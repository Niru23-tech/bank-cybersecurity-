from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.entities import LoginEvent, Device, Transaction
from app.schemas.schemas import AgentFinding

class BehaviourAnalystAgent:
    """
    Analyzes user and account behavioral baselines, device changes, location changes, and login patterns.
    Strictly reports 'Insufficient historical data' if no prior baseline exists.
    """
    
    @staticmethod
    def run(
        db: Session,
        account_number: Optional[str] = None,
        target_login: Optional[LoginEvent] = None,
        target_tx: Optional[Transaction] = None,
        baseline: Optional[Dict[str, Any]] = None
    ) -> AgentFinding:
        key_findings: List[str] = []
        recommendations: List[str] = []
        behaviour_score = 0
        
        if not baseline or not baseline.get("is_baseline_ready"):
            summary = "Insufficient historical behaviour available for anomaly comparison."
            key_findings.append("Account baseline state: Insufficient telemetry to construct standard profile.")
            key_findings.append("No baseline deviation penalties applied; treating incoming telemetry with standard monitoring.")
            return AgentFinding(
                agent_name="Behaviour Analyst",
                status="INSUFFICIENT_DATA",
                score=0,
                summary=summary,
                key_findings=key_findings,
                recommendations=["Accumulate legitimate customer transactions and logins to establish behavioral baseline."],
                metadata={"baseline_status": "INSUFFICIENT_DATA"}
            )
            
        metrics = baseline.get("metrics", {})
        known_devices = metrics.get("known_devices", [])
        typical_locations = metrics.get("typical_locations", [])
        known_ips = metrics.get("known_ips", [])
        
        # Check target login
        if target_login:
            if target_login.device_ref and target_login.device_ref not in known_devices:
                behaviour_score += 25
                key_findings.append(f"Device Deviation: New device '{target_login.device_ref}' used for authentication (Known devices: {len(known_devices)}).")
                recommendations.append("Prompt user for Step-Up Multi-Factor Authentication on unrecognized device.")
                
            if target_login.location and target_login.location not in typical_locations:
                behaviour_score += 20
                key_findings.append(f"Location Deviation: Access from '{target_login.location}' differs from baseline locations ({', '.join(typical_locations)}).")
                recommendations.append("Issue unusual location login notification to customer registered email.")
                
            if target_login.ip_address and target_login.ip_address not in known_ips:
                behaviour_score += 15
                key_findings.append(f"IP Deviation: Unseen IP address '{target_login.ip_address}'.")

        # Check target transaction
        if target_tx:
            if target_tx.device_ref and target_tx.device_ref not in known_devices:
                behaviour_score += 20
                key_findings.append(f"Transaction originated from novel device '{target_tx.device_ref}'.")
                
            if target_tx.location and target_tx.location not in typical_locations:
                behaviour_score += 15
                key_findings.append(f"Transaction location '{target_tx.location}' anomalous relative to historical baseline.")

        behaviour_score = min(100, behaviour_score)
        
        summary = (
            f"Behaviour Analyst detected {len(key_findings)} behavioral deviations against established baseline. "
            f"Behavioral anomaly score: {behaviour_score}/100."
            if key_findings else
            "User behavior conforms to established historical baseline."
        )
        
        return AgentFinding(
            agent_name="Behaviour Analyst",
            status="COMPLETED",
            score=behaviour_score,
            summary=summary,
            key_findings=key_findings if key_findings else ["All activity matches historical baseline parameters."],
            recommendations=recommendations if recommendations else ["Maintain regular behavioral profiling."],
            metadata={"baseline_status": "ESTABLISHED", "known_devices_count": len(known_devices)}
        )
