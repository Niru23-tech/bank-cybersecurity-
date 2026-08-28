import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import List, Optional, Dict, Any

# ================= AUTH SCHEMAS =================
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=64)
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=128)
    password: str = Field(..., min_length=8)
    role: str = Field(default="ANALYST")  # ADMIN, ANALYST, AUDITOR

class UserLogin(BaseModel):
    username: str
    password: str
    mfa_code: Optional[str] = None

class PasswordResetRequest(BaseModel):
    username_or_email: str
    new_password: str = Field(..., min_length=8)

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    email: str
    full_name: str
    role: str
    is_active: bool
    mfa_enabled: bool
    created_at: datetime.datetime

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class FirstTimeSetupStatus(BaseModel):
    is_initialized: bool
    system_version: str = "1.0.0"
    message: str


# ================= MANUAL INGESTION SCHEMAS =================
class AccountCreate(BaseModel):
    account_number: str = Field(..., min_length=3, max_length=64)
    customer_ref: str = Field(..., min_length=2, max_length=64)
    account_type: str = Field(default="SAVINGS")  # SAVINGS, CURRENT, WEALTH, CORPORATE
    status: str = Field(default="ACTIVE")  # ACTIVE, DORMANT, RESTRICTED, FROZEN
    branch: Optional[str] = "Main Branch"
    risk_classification: str = Field(default="LOW")  # LOW, MEDIUM, HIGH
    balance: float = 0.0
    currency: str = "INR"
    source_type: str = "MANUAL"
    source_id: Optional[str] = None

class AccountResponse(AccountCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime.datetime
    updated_at: datetime.datetime


class UserProfileCreate(BaseModel):
    user_id_ref: str
    employee_ref: Optional[str] = None
    role: str
    department: Optional[str] = None
    status: str = "ACTIVE"
    source_type: str = "MANUAL"

class UserProfileResponse(UserProfileCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime.datetime


class DeviceCreate(BaseModel):
    device_id_ref: str
    account_number: Optional[str] = None
    customer_ref: Optional[str] = None
    device_type: str = "DESKTOP"  # MOBILE, DESKTOP, TABLET, ATM
    os: Optional[str] = None
    browser: Optional[str] = None
    fingerprint: Optional[str] = None
    is_trusted: bool = False
    source_type: str = "MANUAL"

class DeviceResponse(DeviceCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    first_seen: datetime.datetime
    last_seen: datetime.datetime


class IPAddressCreate(BaseModel):
    ip_address: str
    account_number: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    isp: Optional[str] = None
    reputation_score: float = 0.0  # 0 to 100
    indicator_type: str = "CLEAN"  # CLEAN, TOR_EXIT_NODE, VPN, PROXY, MALICIOUS
    source_type: str = "MANUAL"

class IPAddressResponse(IPAddressCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime.datetime


class ServerCreate(BaseModel):
    server_id_ref: str
    server_name: str
    environment: str = "PRODUCTION"  # PRODUCTION, STAGING, DMZ, CORE_BANKING
    ip_address: str
    os: Optional[str] = None
    department: Optional[str] = None
    criticality: str = "HIGH"  # LOW, MEDIUM, HIGH, CRITICAL
    monitoring_status: str = "ACTIVE"  # ACTIVE, DEGRADED, OFFLINE
    risk_level: str = "LOW"
    source_type: str = "MANUAL"

class ServerResponse(ServerCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    last_telemetry_at: datetime.datetime
    created_at: datetime.datetime


class LoginEventCreate(BaseModel):
    account_number: Optional[str] = None
    user_ref: Optional[str] = None
    ip_address: str
    device_ref: Optional[str] = None
    location: Optional[str] = None
    auth_result: str = "SUCCESS"  # SUCCESS, FAILED, MFA_REQUIRED, MFA_FAILED, BLOCKED
    mfa_result: Optional[str] = None
    failure_reason: Optional[str] = None
    session_id: Optional[str] = None
    timestamp: Optional[datetime.datetime] = None
    source_type: str = "MANUAL"
    source_id: Optional[str] = None
    correlation_id: Optional[str] = None

class LoginEventResponse(LoginEventCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    timestamp: datetime.datetime


class TransactionCreate(BaseModel):
    transaction_ref: Optional[str] = None
    account_number: str
    amount: float
    currency: str = "INR"
    transaction_type: str = "TRANSFER"  # TRANSFER, WITHDRAWAL, BILL_PAY, POS, ATM, WIRE
    beneficiary_ref: Optional[str] = None
    is_new_beneficiary: bool = False
    source_channel: str = "INTERNET_BANKING"
    destination_ref: Optional[str] = None
    device_ref: Optional[str] = None
    ip_address: Optional[str] = None
    location: Optional[str] = None
    status: str = "COMPLETED"  # COMPLETED, PENDING, FLAGGED, FROZEN, REJECTED
    timestamp: Optional[datetime.datetime] = None
    source_type: str = "MANUAL"
    source_id: Optional[str] = None
    correlation_id: Optional[str] = None

class TransactionResponse(TransactionCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    transaction_ref: str
    timestamp: datetime.datetime


class SecurityEventCreate(BaseModel):
    event_ref: Optional[str] = None
    event_type: str  # PASSWORD_CHANGE, FAILED_LOGINS, BRUTE_FORCE, PRIVILEGE_ESCALATION, UNUSUAL_ACCESS, MALWARE_DETECTED, PORT_SCAN, UNAUTHORIZED_API_CALL
    severity: str = "MEDIUM"  # LOW, MEDIUM, HIGH, CRITICAL
    source_system: str = "SIEM"
    account_number: Optional[str] = None
    ip_address: Optional[str] = None
    device_ref: Optional[str] = None
    server_ref: Optional[str] = None
    description: str
    raw_payload: Optional[str] = None
    timestamp: Optional[datetime.datetime] = None
    source_type: str = "MANUAL"
    correlation_id: Optional[str] = None

class SecurityEventResponse(SecurityEventCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_ref: str
    timestamp: datetime.datetime


class ThreatIndicatorCreate(BaseModel):
    indicator_type: str = "IP"  # IP, DOMAIN, HASH, URL, BEHAVIOR
    indicator_value: str
    source: str = "INTERNAL_INTEL"
    reputation: str = "SUSPICIOUS"  # SUSPICIOUS, MALICIOUS, UNKNOWN
    severity: str = "HIGH"  # LOW, MEDIUM, HIGH, CRITICAL
    description: Optional[str] = None
    source_type: str = "MANUAL"

class ThreatIndicatorResponse(ThreatIndicatorCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    first_seen: datetime.datetime
    last_seen: datetime.datetime


# ================= HUMAN IN THE LOOP RESPONSE SCHEMAS =================
class ResponseActionCreate(BaseModel):
    incident_id: Optional[int] = None
    action_type: str  # BLOCK_IP, LOCK_ACCOUNT, FREEZE_TRANSACTION, REVOKE_SESSION, FORCE_MFA, ISOLATE_DEVICE, ESCALATE_SOC
    target_entity: str
    rationale: str
    recommended_by: str = "AI_RESPONSE_AGENT"

class ResponseActionDecision(BaseModel):
    decision: str  # APPROVE, REJECT
    comment: Optional[str] = None

class ResponseActionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    incident_id: Optional[int] = None
    action_type: str
    target_entity: str
    rationale: str
    status: str
    recommended_by: str
    approved_by: Optional[str] = None
    approved_at: Optional[datetime.datetime] = None
    audit_comment: Optional[str] = None
    created_at: datetime.datetime


# ================= AI CORRELATION & RISK SCHEMAS =================
class RiskFactor(BaseModel):
    category: str
    title: str
    points: int
    evidence: str
    severity: str

class RiskBreakdown(BaseModel):
    total_score: int
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    factors: List[RiskFactor]
    baseline_status: str

class GraphNode(BaseModel):
    id: str
    label: str
    type: str  # ACCOUNT, USER, DEVICE, IP, SERVER, TRANSACTION, SECURITY_EVENT, THREAT_INDICATOR
    risk_level: str
    properties: Dict[str, Any] = {}

class GraphEdge(BaseModel):
    source: str
    target: str
    label: str
    relationship: str
    weight: float = 1.0

class AttackGraph(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]

class TimelineEvent(BaseModel):
    id: str
    timestamp: str
    entity_type: str
    event_name: str
    severity: str
    description: str
    source: str
    raw_ref: Optional[str] = None

class AttackTimeline(BaseModel):
    events: List[TimelineEvent]

class AgentFinding(BaseModel):
    agent_name: str
    status: str
    score: int
    summary: str
    key_findings: List[str]
    recommendations: List[str]
    metadata: Dict[str, Any] = {}

class AnalyzeIncidentRequest(BaseModel):
    account_number: Optional[str] = None
    transaction_ref: Optional[str] = None
    ip_address: Optional[str] = None
    device_ref: Optional[str] = None
    trigger_reason: Optional[str] = "Manual Investigation Trigger"

class IncidentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    incident_ref: str
    title: str
    severity: str
    status: str
    risk_score: int
    financial_exposure: float
    affected_account: Optional[str] = None
    description: str
    created_at: datetime.datetime
    updated_at: datetime.datetime

class IncidentDetailResponse(IncidentResponse):
    timeline: List[TimelineEvent] = []
    graph: AttackGraph = AttackGraph(nodes=[], edges=[])
    risk_breakdown: Optional[RiskBreakdown] = None
    ai_synthesis: Optional[str] = None
    agent_results: List[AgentFinding] = []
    response_actions: List[ResponseActionResponse] = []


# ================= DASHBOARD & INTEGRATIONS SCHEMAS =================
class DashboardStatsResponse(BaseModel):
    monitored_accounts_count: int
    active_incidents_count: int
    suspicious_transactions_count: int
    critical_threats_count: int
    financial_exposure_total: float
    currency: str = "INR"
    connected_data_sources_count: int
    total_data_sources_count: int
    unresolved_responses_count: int
    last_event_timestamp: Optional[datetime.datetime]

class DataSourceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    source_name: str
    source_type: str
    status: str  # NOT_CONFIGURED, CONFIGURED, CONNECTED, ERROR, DISCONNECTED
    last_heartbeat_at: Optional[datetime.datetime] = None
    created_at: datetime.datetime

class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_username: str
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    details_json: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    status: str
    timestamp: datetime.datetime
