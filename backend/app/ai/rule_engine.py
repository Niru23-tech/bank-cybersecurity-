from typing import List, Dict, Any, Optional
import datetime
from sqlalchemy.orm import Session
from app.models.entities import (
    Transaction, LoginEvent, SecurityEvent, ThreatIndicator, IPAddress, Device
)
from app.schemas.schemas import RiskFactor

class BankingRuleEngine:
    """
    Deterministic rule engine evaluating active banking cyber & fraud rules.
    Outputs structured contributing risk factors with specific evidence.
    """

    @staticmethod
    def evaluate_rules(
        db: Session,
        account_number: Optional[str] = None,
        target_tx: Optional[Transaction] = None,
        target_login: Optional[LoginEvent] = None,
        baseline: Optional[Dict[str, Any]] = None
    ) -> List[RiskFactor]:
        factors: List[RiskFactor] = []
        
        # 1. Threat Indicator Match (IP or Value)
        target_ip = (target_tx.ip_address if target_tx else None) or (target_login.ip_address if target_login else None)
        if target_ip:
            threat = db.query(ThreatIndicator).filter(
                ThreatIndicator.indicator_value == target_ip
            ).first()
            if threat:
                factors.append(RiskFactor(
                    category="THREAT_INTELLIGENCE",
                    title="Known Threat Indicator Match",
                    points=25 if threat.severity == "CRITICAL" else 18,
                    evidence=f"IP {target_ip} matches active threat intelligence feed: '{threat.description or threat.indicator_value}' (Severity: {threat.severity})",
                    severity=threat.severity
                ))
            else:
                # Check IPAddress table reputation
                ip_record = db.query(IPAddress).filter(IPAddress.ip_address == target_ip).first()
                if ip_record and ip_record.indicator_type in ["TOR_EXIT_NODE", "VPN", "PROXY", "MALICIOUS"]:
                    factors.append(RiskFactor(
                        category="NETWORK_ANOMALY",
                        title=f"Suspicious IP Classifier: {ip_record.indicator_type}",
                        points=18,
                        evidence=f"IP {target_ip} flagged as {ip_record.indicator_type} from {ip_record.city or 'Unknown'}, {ip_record.country or 'Unknown'}",
                        severity="HIGH"
                    ))

        # 2. New or Unrecognized Device
        target_device = (target_tx.device_ref if target_tx else None) or (target_login.device_ref if target_login else None)
        if target_device and baseline and baseline.get("is_baseline_ready"):
            known_devices = baseline.get("metrics", {}).get("known_devices", [])
            if target_device not in known_devices:
                factors.append(RiskFactor(
                    category="DEVICE_ANOMALY",
                    title="Unrecognized Device Identifier",
                    points=15,
                    evidence=f"Device ID '{target_device}' is not present in established account baseline ({len(known_devices)} known devices).",
                    severity="MEDIUM"
                ))

        # 3. Location Anomaly
        target_location = (target_tx.location if target_tx else None) or (target_login.location if target_login else None)
        if target_location and baseline and baseline.get("is_baseline_ready"):
            typical_locations = baseline.get("metrics", {}).get("typical_locations", [])
            if typical_locations and target_location not in typical_locations:
                factors.append(RiskFactor(
                    category="GEOGRAPHIC_ANOMALY",
                    title="Geographic Deviation from Baseline",
                    points=12,
                    evidence=f"Access location '{target_location}' deviates from historical locations: {', '.join(typical_locations)}",
                    severity="MEDIUM"
                ))

        # 4. New Beneficiary Flag
        if target_tx and target_tx.is_new_beneficiary:
            factors.append(RiskFactor(
                category="FRAUD_INDICATOR",
                title="New Beneficiary Transfer",
                points=10,
                evidence=f"Transaction destined for newly registered beneficiary '{target_tx.beneficiary_ref or 'UNSPECIFIED'}'.",
                severity="MEDIUM"
            ))

        # 5. Transaction Amount Deviation
        if target_tx and baseline and baseline.get("is_baseline_ready"):
            avg_amt = baseline.get("metrics", {}).get("average_amount", 0.0)
            max_amt = baseline.get("metrics", {}).get("max_amount", 0.0)
            if avg_amt > 0 and target_tx.amount > (avg_amt * 3):
                deviation_pct = int(((target_tx.amount - avg_amt) / avg_amt) * 100)
                factors.append(RiskFactor(
                    category="FINANCIAL_ANOMALY",
                    title="Transaction Amount Spike (>300% Deviation)",
                    points=20,
                    evidence=f"Amount {target_tx.currency} {target_tx.amount:,.2f} deviates +{deviation_pct}% from baseline average ({target_tx.currency} {avg_amt:,.2f}).",
                    severity="HIGH"
                ))
        elif target_tx and target_tx.amount >= 200000:
            # High value threshold even without baseline
            factors.append(RiskFactor(
                category="HIGH_VALUE_EXPOSURE",
                title="High-Value Financial Transfer",
                points=15,
                evidence=f"Transaction value {target_tx.currency} {target_tx.amount:,.2f} exceeds high-value audit threshold ({target_tx.currency} 200,000.00).",
                severity="MEDIUM"
            ))

        # 6. Security Event Preceding Transfer (Account Takeover Indicator)
        if account_number:
            sec_events = db.query(SecurityEvent).filter(
                SecurityEvent.account_number == account_number
            ).all()
            for se in sec_events:
                if se.event_type in ["PASSWORD_CHANGE", "MFA_RESET", "BRUTE_FORCE", "PRIVILEGE_ESCALATION"]:
                    factors.append(RiskFactor(
                        category="ACCOUNT_TAKEOVER_RISK",
                        title=f"Critical Preceding Security Event: {se.event_type}",
                        points=18,
                        evidence=f"Preceding event detected: '{se.description}' (Severity: {se.severity})",
                        severity="HIGH"
                    ))

        # 7. Off-Hours Access Window (01:00 AM - 05:00 AM)
        event_time = (target_tx.timestamp if target_tx else None) or (target_login.timestamp if target_login else None)
        if event_time and (1 <= event_time.hour <= 5):
            factors.append(RiskFactor(
                category="TEMPORAL_ANOMALY",
                title="Unusual Off-Hours Transaction/Login (01:00 - 05:00)",
                points=8,
                evidence=f"Activity occurred at {event_time.strftime('%H:%M:%S UTC')}, outside standard banking operation hours.",
                severity="LOW"
            ))

        # 8. Failed Login Attempts Preceding
        if account_number:
            failed_logins = db.query(LoginEvent).filter(
                LoginEvent.account_number == account_number,
                LoginEvent.auth_result.in_(["FAILED", "MFA_FAILED", "BLOCKED"])
            ).count()
            if failed_logins >= 2:
                factors.append(RiskFactor(
                    category="AUTHENTICATION_ANOMALY",
                    title="Multiple Preceding Authentication Failures",
                    points=10,
                    evidence=f"Detected {failed_logins} failed authentication attempt(s) associated with this account.",
                    severity="MEDIUM"
                ))

        return factors
