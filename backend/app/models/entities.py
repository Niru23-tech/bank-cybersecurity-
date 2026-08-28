import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text, JSON, ForeignKey, Enum
)
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    email = Column(String(128), unique=True, index=True, nullable=False)
    full_name = Column(String(128), nullable=False)
    role = Column(String(32), default="ANALYST", nullable=False)  # ADMIN, ANALYST, AUDITOR
    hashed_password = Column(String(256), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    mfa_secret = Column(String(64), nullable=True)
    mfa_enabled = Column(Boolean, default=False, nullable=False)
    failed_attempts = Column(Integer, default=0, nullable=False)
    locked_until = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)


class Account(Base):
    __tablename__ = "accounts"
    
    id = Column(Integer, primary_key=True, index=True)
    account_number = Column(String(64), unique=True, index=True, nullable=False)
    customer_ref = Column(String(64), index=True, nullable=False)
    account_type = Column(String(32), default="SAVINGS", nullable=False)  # SAVINGS, CURRENT, WEALTH, CORPORATE
    status = Column(String(32), default="ACTIVE", nullable=False)  # ACTIVE, DORMANT, RESTRICTED, FROZEN
    branch = Column(String(128), nullable=True)
    risk_classification = Column(String(32), default="LOW", nullable=False)  # LOW, MEDIUM, HIGH
    balance = Column(Float, default=0.0, nullable=False)
    currency = Column(String(8), default="INR", nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)  # MANUAL, CORE_BANKING, API
    source_id = Column(String(64), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)


class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id_ref = Column(String(64), unique=True, index=True, nullable=False)
    employee_ref = Column(String(64), index=True, nullable=True)
    role = Column(String(64), nullable=False)
    department = Column(String(64), nullable=True)
    status = Column(String(32), default="ACTIVE", nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class Device(Base):
    __tablename__ = "devices"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id_ref = Column(String(64), index=True, nullable=False)
    account_number = Column(String(64), index=True, nullable=True)
    customer_ref = Column(String(64), index=True, nullable=True)
    device_type = Column(String(32), default="DESKTOP", nullable=False)  # MOBILE, DESKTOP, TABLET, ATM
    os = Column(String(64), nullable=True)
    browser = Column(String(64), nullable=True)
    fingerprint = Column(String(128), nullable=True)
    is_trusted = Column(Boolean, default=False, nullable=False)
    first_seen = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    last_seen = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)


class IPAddress(Base):
    __tablename__ = "ip_addresses"
    
    id = Column(Integer, primary_key=True, index=True)
    ip_address = Column(String(64), index=True, nullable=False)
    account_number = Column(String(64), index=True, nullable=True)
    country = Column(String(64), nullable=True)
    city = Column(String(64), nullable=True)
    isp = Column(String(128), nullable=True)
    reputation_score = Column(Float, default=0.0, nullable=False)  # 0 to 100 (100 = malicious)
    indicator_type = Column(String(32), default="CLEAN", nullable=False)  # CLEAN, TOR_EXIT_NODE, VPN, PROXY, MALICIOUS
    source_type = Column(String(32), default="MANUAL", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class Server(Base):
    __tablename__ = "servers"
    
    id = Column(Integer, primary_key=True, index=True)
    server_id_ref = Column(String(64), unique=True, index=True, nullable=False)
    server_name = Column(String(128), nullable=False)
    environment = Column(String(32), default="PRODUCTION", nullable=False)  # PRODUCTION, STAGING, DMZ, CORE_BANKING
    ip_address = Column(String(64), nullable=False)
    os = Column(String(64), nullable=True)
    department = Column(String(64), nullable=True)
    criticality = Column(String(32), default="HIGH", nullable=False)  # LOW, MEDIUM, HIGH, CRITICAL
    monitoring_status = Column(String(32), default="ACTIVE", nullable=False)  # ACTIVE, DEGRADED, OFFLINE
    risk_level = Column(String(32), default="LOW", nullable=False)  # LOW, MEDIUM, HIGH, CRITICAL
    last_telemetry_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class LoginEvent(Base):
    __tablename__ = "login_events"
    
    id = Column(Integer, primary_key=True, index=True)
    account_number = Column(String(64), index=True, nullable=True)
    user_ref = Column(String(64), index=True, nullable=True)
    ip_address = Column(String(64), index=True, nullable=False)
    device_ref = Column(String(64), index=True, nullable=True)
    location = Column(String(128), nullable=True)
    auth_result = Column(String(32), default="SUCCESS", nullable=False)  # SUCCESS, FAILED, MFA_REQUIRED, MFA_FAILED, BLOCKED
    mfa_result = Column(String(32), nullable=True)  # SUCCESS, FAILED, SKIPPED
    failure_reason = Column(String(128), nullable=True)
    session_id = Column(String(64), nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)
    source_id = Column(String(64), nullable=True)
    correlation_id = Column(String(64), index=True, nullable=True)


class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    transaction_ref = Column(String(64), unique=True, index=True, nullable=False)
    account_number = Column(String(64), index=True, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(8), default="INR", nullable=False)
    transaction_type = Column(String(32), default="TRANSFER", nullable=False)  # TRANSFER, WITHDRAWAL, BILL_PAY, POS, ATM, WIRE
    beneficiary_ref = Column(String(64), nullable=True)
    is_new_beneficiary = Column(Boolean, default=False, nullable=False)
    source_channel = Column(String(32), default="INTERNET_BANKING", nullable=False)
    destination_ref = Column(String(64), nullable=True)
    device_ref = Column(String(64), nullable=True)
    ip_address = Column(String(64), nullable=True)
    location = Column(String(128), nullable=True)
    status = Column(String(32), default="COMPLETED", nullable=False)  # COMPLETED, PENDING, FLAGGED, FROZEN, REJECTED
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)
    source_id = Column(String(64), nullable=True)
    correlation_id = Column(String(64), index=True, nullable=True)


class SecurityEvent(Base):
    __tablename__ = "security_events"
    
    id = Column(Integer, primary_key=True, index=True)
    event_ref = Column(String(64), unique=True, index=True, nullable=False)
    event_type = Column(String(64), nullable=False)  # PASSWORD_CHANGE, FAILED_LOGINS, BRUTE_FORCE, PRIVILEGE_ESCALATION, UNUSUAL_ACCESS, MALWARE_DETECTED, PORT_SCAN, UNAUTHORIZED_API_CALL
    severity = Column(String(32), default="MEDIUM", nullable=False)  # LOW, MEDIUM, HIGH, CRITICAL
    source_system = Column(String(64), default="SIEM", nullable=False)
    account_number = Column(String(64), index=True, nullable=True)
    ip_address = Column(String(64), index=True, nullable=True)
    device_ref = Column(String(64), nullable=True)
    server_ref = Column(String(64), nullable=True)
    description = Column(Text, nullable=False)
    raw_payload = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)
    correlation_id = Column(String(64), index=True, nullable=True)


class ThreatIndicator(Base):
    __tablename__ = "threat_indicators"
    
    id = Column(Integer, primary_key=True, index=True)
    indicator_type = Column(String(32), nullable=False)  # IP, DOMAIN, HASH, URL, BEHAVIOR
    indicator_value = Column(String(128), unique=True, index=True, nullable=False)
    source = Column(String(64), default="INTERNAL_INTEL", nullable=False)
    reputation = Column(String(32), default="SUSPICIOUS", nullable=False)  # SUSPICIOUS, MALICIOUS, UNKNOWN
    severity = Column(String(32), default="HIGH", nullable=False)  # LOW, MEDIUM, HIGH, CRITICAL
    description = Column(Text, nullable=True)
    first_seen = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    last_seen = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    source_type = Column(String(32), default="MANUAL", nullable=False)


class Incident(Base):
    __tablename__ = "incidents"
    
    id = Column(Integer, primary_key=True, index=True)
    incident_ref = Column(String(64), unique=True, index=True, nullable=False)
    title = Column(String(256), nullable=False)
    severity = Column(String(32), default="HIGH", nullable=False)  # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String(32), default="OPEN", nullable=False)  # OPEN, UNDER_INVESTIGATION, CONTAINED, RESOLVED, DISMISSED
    risk_score = Column(Integer, default=0, nullable=False)  # 0 - 100
    financial_exposure = Column(Float, default=0.0, nullable=False)
    affected_account = Column(String(64), index=True, nullable=True)
    description = Column(Text, nullable=False)
    timeline_json = Column(JSON, nullable=True)
    graph_json = Column(JSON, nullable=True)
    risk_breakdown_json = Column(JSON, nullable=True)
    ai_synthesis = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)


class IncidentEntity(Base):
    __tablename__ = "incident_entities"
    
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    entity_type = Column(String(32), nullable=False)  # ACCOUNT, USER, DEVICE, IP, SERVER, TRANSACTION, SECURITY_EVENT, THREAT_INDICATOR
    entity_value = Column(String(128), nullable=False)
    role_in_incident = Column(String(64), nullable=True)
    first_seen_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class AgentResult(Base):
    __tablename__ = "agent_results"
    
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    agent_name = Column(String(64), nullable=False)  # ThreatAnalyst, FraudAnalyst, BehaviourAnalyst, ForensicsAgent, ResponseAgent, ExecutiveReportAgent
    status = Column(String(32), default="COMPLETED", nullable=False)
    summary = Column(Text, nullable=False)
    findings_json = Column(JSON, nullable=True)
    score = Column(Integer, default=0, nullable=False)
    recommendations_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class ResponseAction(Base):
    __tablename__ = "response_actions"
    
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="SET NULL"), nullable=True)
    action_type = Column(String(64), nullable=False)  # BLOCK_IP, LOCK_ACCOUNT, FREEZE_TRANSACTION, REVOKE_SESSION, FORCE_MFA, ISOLATE_DEVICE, ESCALATE_SOC
    target_entity = Column(String(128), nullable=False)
    rationale = Column(Text, nullable=False)
    status = Column(String(32), default="PENDING_APPROVAL", nullable=False)  # PENDING_APPROVAL, APPROVED, REJECTED, EXECUTED, FAILED
    recommended_by = Column(String(64), default="AI_RESPONSE_AGENT", nullable=False)
    approved_by = Column(String(64), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    audit_comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_username = Column(String(64), nullable=False)
    action = Column(String(64), nullable=False)
    entity_type = Column(String(64), nullable=False)
    entity_id = Column(String(128), nullable=True)
    details_json = Column(JSON, nullable=True)
    ip_address = Column(String(64), nullable=True)
    status = Column(String(32), default="SUCCESS", nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class DataSource(Base):
    __tablename__ = "data_sources"
    
    id = Column(Integer, primary_key=True, index=True)
    source_name = Column(String(64), unique=True, nullable=False)
    source_type = Column(String(32), nullable=False)  # CORE_BANKING, TRANSACTION_SYSTEM, IAM, SIEM, NETWORK, ENDPOINT, THREAT_INTEL, MANUAL
    status = Column(String(32), default="NOT_CONFIGURED", nullable=False)  # NOT_CONFIGURED, CONFIGURED, CONNECTED, ERROR, DISCONNECTED
    config_json = Column(JSON, nullable=True)
    last_heartbeat_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class APIKey(Base):
    __tablename__ = "api_keys"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(64), nullable=False)
    key_hash = Column(String(256), nullable=False)
    prefix = Column(String(16), nullable=False)
    role = Column(String(32), default="INGESTION_SERVICE", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
