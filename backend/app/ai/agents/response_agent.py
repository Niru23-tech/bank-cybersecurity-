from typing import Dict, Any, List, Optional
from app.schemas.schemas import AgentFinding, ResponseActionCreate, RiskBreakdown

class ResponseAgent:
    """
    Formulates targeted human-in-the-loop response recommendations based on findings.
    Never executes actions automatically without security analyst authorization.
    """
    
    @staticmethod
    def run(
        risk_breakdown: RiskBreakdown,
        account_number: Optional[str] = None,
        transaction_ref: Optional[str] = None,
        ip_address: Optional[str] = None,
        device_ref: Optional[str] = None
    ) -> tuple[AgentFinding, List[ResponseActionCreate]]:
        recommended_actions: List[ResponseActionCreate] = []
        key_findings: List[str] = []
        action_strings: List[str] = []
        
        # 1. Freeze Transaction if High Risk & Transaction exists
        if transaction_ref and risk_breakdown.total_score >= 60:
            act = ResponseActionCreate(
                action_type="FREEZE_TRANSACTION",
                target_entity=transaction_ref,
                rationale=f"High risk score ({risk_breakdown.total_score}/100) indicates elevated potential fraud. Recommended freezing settlement pending analyst confirmation.",
                recommended_by="AI_RESPONSE_AGENT"
            )
            recommended_actions.append(act)
            action_strings.append(f"FREEZE_TRANSACTION on {transaction_ref}")
            key_findings.append(f"Proposed financial containment: Freeze transaction '{transaction_ref}'")

        # 2. Block IP if Threat / Malicious IP detected
        threat_factors = [f for f in risk_breakdown.factors if f.category in ["THREAT_INTELLIGENCE", "NETWORK_ANOMALY"]]
        if threat_factors and ip_address:
            act = ResponseActionCreate(
                action_type="BLOCK_IP",
                target_entity=ip_address,
                rationale=f"IP address {ip_address} triggered critical threat intelligence rules ({threat_factors[0].title}). Immediate edge perimeter blocking recommended.",
                recommended_by="AI_RESPONSE_AGENT"
            )
            recommended_actions.append(act)
            action_strings.append(f"BLOCK_IP on {ip_address}")
            key_findings.append(f"Proposed perimeter containment: Block IP '{ip_address}' at perimeter firewall")

        # 3. Lock Account or Force MFA if Account Takeover / Critical Risk
        if account_number and risk_breakdown.total_score >= 75:
            act = ResponseActionCreate(
                action_type="LOCK_ACCOUNT",
                target_entity=account_number,
                rationale=f"Composite risk score ({risk_breakdown.total_score}/100) exceeds safety threshold. Temporary account locking recommended to protect customer capital.",
                recommended_by="AI_RESPONSE_AGENT"
            )
            recommended_actions.append(act)
            action_strings.append(f"LOCK_ACCOUNT on {account_number}")
            key_findings.append(f"Proposed account security: Temporarily lock account '{account_number}'")
        elif account_number and risk_breakdown.total_score >= 40:
            act = ResponseActionCreate(
                action_type="FORCE_MFA",
                target_entity=account_number,
                rationale=f"Moderate behavioral deviation ({risk_breakdown.total_score}/100). Step-up hardware MFA re-verification recommended.",
                recommended_by="AI_RESPONSE_AGENT"
            )
            recommended_actions.append(act)
            action_strings.append(f"FORCE_MFA on {account_number}")
            key_findings.append(f"Proposed identity step-up: Force MFA challenge for account '{account_number}'")

        # 4. Escalate to SOC if Critical
        if risk_breakdown.total_score >= 80:
            act = ResponseActionCreate(
                action_type="ESCALATE_SOC",
                target_entity=f"INCIDENT_ACCOUNT_{account_number or 'UNKNOWN'}",
                rationale="Critical composite threat level requiring immediate Level-3 SOC incident commander dispatch.",
                recommended_by="AI_RESPONSE_AGENT"
            )
            recommended_actions.append(act)
            action_strings.append("ESCALATE_SOC (L3 Priority)")
            key_findings.append("Proposed governance: Escalate incident to L3 SOC On-Call Incident Commander")

        agent_finding = AgentFinding(
            agent_name="Response Agent",
            status="COMPLETED",
            score=min(100, len(recommended_actions) * 25),
            summary=f"Response Agent formulated {len(recommended_actions)} targeted mitigation actions requiring human analyst authorization.",
            key_findings=key_findings if key_findings else ["No urgent containment actions warranted at current risk level."],
            recommendations=action_strings if action_strings else ["Continue standard monitoring."],
            metadata={"actions_count": len(recommended_actions)}
        )
        
        return agent_finding, recommended_actions
