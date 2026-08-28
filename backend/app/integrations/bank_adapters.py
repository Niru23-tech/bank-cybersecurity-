from typing import Dict, Any, List
from app.integrations.base import BaseBankIntegration

class TransactionSystemAdapter(BaseBankIntegration):
    """
    Adapter for Payment Gateway / Switch / Wire Settlement Systems (e.g. UPI Switch, NEFT/RTGS, SWIFT, Card Switch).
    """
    def __init__(self):
        super().__init__(source_name="Payment Switch & Transaction Processing", source_type="TRANSACTION_SYSTEM")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 2: Real-time Transaction Processing & Switches",
            "supported_protocols": ["ISO 8583 TCP", "ISO 20022 XML", "Apache Kafka Streaming", "REST Webhooks"],
            "required_credentials": ["Payment Switch HMAC Key", "HSM Pin Block Key", "Network Interface Token"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Streams real-time financial transactions, beneficiary changes, and high-velocity velocity records."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        if action_type == "FREEZE_TRANSACTION":
            return True
        return False


class IAMAdapter(BaseBankIntegration):
    """
    Adapter for Identity & Access Management (e.g., Active Directory, Keycloak, PingIdentity, Okta).
    """
    def __init__(self):
        super().__init__(source_name="Bank IAM & Single Sign-On", source_type="IAM")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 3: IAM, SSO & Customer Authentication",
            "supported_protocols": ["OAuth 2.0 / OIDC", "SAML 2.0", "LDAP / LDAPS", "SCIM 2.0"],
            "required_credentials": ["OIDC Client Secret", "LDAP Service Account Binding", "MFA Gateway Token"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Captures customer and employee authentication attempts, MFA failures, session tokens, and password reset events."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        if action_type in ["REVOKE_SESSION", "FORCE_MFA"]:
            return True
        return False


class SIEMAdapter(BaseBankIntegration):
    """
    Adapter for Bank Security Information & Event Management (e.g., Splunk, IBM QRadar, Microsoft Sentinel, Elastic SIEM).
    """
    def __init__(self):
        super().__init__(source_name="Bank Central SIEM & SOC Pipeline", source_type="SIEM")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 6: SIEM & SOC Ingestion Pipeline",
            "supported_protocols": ["Splunk HEC", "Syslog-ng TLS", "Elasticsearch API", "Logstash TCP"],
            "required_credentials": ["SIEM HEC Token", "Log Ingestion Certificate", "Search Query API Key"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Aggregates normalized security events, failed login clusters, brute force alerts, and privilege escalation notices."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        if action_type == "ESCALATE_SOC":
            return True
        return False


class NetworkSecurityAdapter(BaseBankIntegration):
    """
    Adapter for Firewall, WAF & Network Intrusion Prevention (e.g., Palo Alto Networks, Fortinet, Cloudflare WAF).
    """
    def __init__(self):
        super().__init__(source_name="Bank Perimeter & WAF Gateway", source_type="NETWORK")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 5: Perimeter Firewall, WAF & Network Flow",
            "supported_protocols": ["REST API", "IPFIX / NetFlow", "SNMP v3", "Syslog TLS"],
            "required_credentials": ["Firewall Admin API Key", "WAF Policy Manager Certificate"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Monitors perimeter IPs, geographic anomalies, TOR exit node traffic, and network rate anomalies."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        if action_type == "BLOCK_IP":
            return True
        return False


class EndpointSecurityAdapter(BaseBankIntegration):
    """
    Adapter for Endpoint Detection & Response (e.g. CrowdStrike Falcon, Microsoft Defender, SentinelOne).
    """
    def __init__(self):
        super().__init__(source_name="EDR & Bank Server Agent", source_type="ENDPOINT")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 4: Server & Banking Terminal Endpoint Security",
            "supported_protocols": ["EDR Cloud Stream API", "Webhook Ingestion", "Agent Telemetry"],
            "required_credentials": ["Falcon OAuth2 Client Secret", "Agent Fleet API Key"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Receives endpoint threat detections, unauthorized file executions on core servers, and device quarantine capabilities."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        if action_type == "ISOLATE_DEVICE":
            return True
        return False


class ThreatIntelligenceAdapter(BaseBankIntegration):
    """
    Adapter for Threat Intelligence Feeds (e.g., MISP, AlienVault OTX, VirusTotal, FS-ISAC).
    """
    def __init__(self):
        super().__init__(source_name="FS-ISAC & Cyber Threat Intel Feeds", source_type="THREAT_INTEL")

    def get_connector_metadata(self) -> Dict[str, Any]:
        return {
            "name": self.source_name,
            "type": self.source_type,
            "layer": "Layer 6: Financial Threat Intelligence & IOC Feeds",
            "supported_protocols": ["STIX/TAXII 2.1", "MISP REST API", "MISP ZeroMQ", "OTX Direct"],
            "required_credentials": ["FS-ISAC TAXII Client Certificate", "MISP Auth Key"],
            "status": self.status,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "description": "Synchronizes known malicious IP indicators, botnet C2 domains, and banking trojan hash signatures."
        }

    def poll_telemetry(self) -> List[Dict[str, Any]]:
        return []

    def dispatch_response_action(self, action_type: str, target: str, payload: Dict[str, Any]) -> bool:
        return False
