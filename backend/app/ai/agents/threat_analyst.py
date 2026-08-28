from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.entities import ThreatIndicator, IPAddress, SecurityEvent, Server
from app.schemas.schemas import AgentFinding

class ThreatAnalystAgent:
    """
    Analyzes IPs, network indicators, server criticality, security events, and threat intelligence.
    """
    
    @staticmethod
    def run(
        db: Session,
        account_number: Optional[str] = None,
        ip_address: Optional[str] = None,
        server_ref: Optional[str] = None
    ) -> AgentFinding:
        key_findings: List[str] = []
        recommendations: List[str] = []
        threat_score = 0
        
        # 1. Investigate IP against Threat Indicators
        if ip_address:
            indicator = db.query(ThreatIndicator).filter(ThreatIndicator.indicator_value == ip_address).first()
            if indicator:
                key_findings.append(f"MATCH: IP {ip_address} identified in Threat Intel database ({indicator.reputation}, Severity: {indicator.severity}).")
                key_findings.append(f"Intel Description: {indicator.description or 'Known Malicious Infrastructure'}")
                recommendations.append(f"Block IP address {ip_address} on edge firewalls and WAF.")
                threat_score += 40
            else:
                ip_record = db.query(IPAddress).filter(IPAddress.ip_address == ip_address).first()
                if ip_record and ip_record.indicator_type != "CLEAN":
                    key_findings.append(f"IP {ip_address} classified as {ip_record.indicator_type} from {ip_record.city or 'Unknown'}, {ip_record.country or 'Unknown'}.")
                    recommendations.append(f"Flag connection from anonymizer/VPN network ({ip_address}).")
                    threat_score += 25
                elif ip_record:
                    key_findings.append(f"IP {ip_address} has clean indicator status.")
        
        # 2. Check Security Events for account or server
        sec_query = db.query(SecurityEvent)
        if account_number:
            sec_query = sec_query.filter(SecurityEvent.account_number == account_number)
        sec_events = sec_query.all()
        
        for se in sec_events:
            key_findings.append(f"Security Alert: {se.event_type} (Severity: {se.severity}) - '{se.description}'")
            if se.severity == "CRITICAL":
                threat_score += 30
            elif se.severity == "HIGH":
                threat_score += 20
            elif se.severity == "MEDIUM":
                threat_score += 10
                
        # 3. Check Server Criticality if applicable
        if server_ref:
            server = db.query(Server).filter(Server.server_id_ref == server_ref).first()
            if server:
                key_findings.append(f"Target Server '{server.server_name}' ({server.environment}) has Criticality Tier: {server.criticality}")
                if server.criticality in ["HIGH", "CRITICAL"]:
                    threat_score += 15

        threat_score = min(100, threat_score)
        
        summary = (
            f"Threat Analyst evaluated {len(key_findings)} indicators. "
            f"Determined overall threat telemetry score of {threat_score}/100."
            if key_findings else
            "Threat Analyst detected no active indicators or alerts in telemetry."
        )
        
        return AgentFinding(
            agent_name="Threat Analyst",
            status="COMPLETED",
            score=threat_score,
            summary=summary,
            key_findings=key_findings if key_findings else ["No malicious IOCs or network anomalies detected."],
            recommendations=recommendations if recommendations else ["Maintain standard SIEM monitoring."],
            metadata={"ip_analyzed": ip_address, "security_events_count": len(sec_events)}
        )
