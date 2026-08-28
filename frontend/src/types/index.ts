export type UserRole = 'ADMIN' | 'ANALYST' | 'AUDITOR';

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  mfa_enabled: boolean;
  created_at: string;
}

export interface FirstTimeSetupStatus {
  is_initialized: boolean;
  system_version: string;
  message: string;
}

export interface DashboardStats {
  monitored_accounts_count: number;
  active_incidents_count: number;
  suspicious_transactions_count: number;
  critical_threats_count: number;
  financial_exposure_total: number;
  currency: string;
  connected_data_sources_count: number;
  total_data_sources_count: number;
  unresolved_responses_count: number;
  last_event_timestamp: string | null;
}

export interface TelemetryFeedItem {
  id: string;
  type: 'TRANSACTION' | 'LOGIN' | 'SECURITY_EVENT';
  title: string;
  subtitle: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  timestamp: string;
  source: string;
}

export interface AccountItem {
  id: number;
  account_number: string;
  customer_ref: string;
  account_type: string;
  status: 'ACTIVE' | 'DORMANT' | 'RESTRICTED' | 'FROZEN';
  branch?: string;
  risk_classification: string;
  balance: number;
  currency: string;
  source_type: string;
  created_at: string;
}

export interface RiskFactor {
  category: string;
  title: string;
  points: number;
  evidence: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface RiskBreakdown {
  total_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
  baseline_status: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'ACCOUNT' | 'USER' | 'DEVICE' | 'IP' | 'SERVER' | 'TRANSACTION' | 'SECURITY_EVENT' | 'THREAT_INDICATOR';
  risk_level: string;
  properties?: Record<string, any>;
}

export interface GraphEdge {
  source: string;
  target: string;
  label: string;
  relationship: string;
  weight?: number;
}

export interface AttackGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  entity_type: string;
  event_name: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  source: string;
  raw_ref?: string;
}

export interface AgentFinding {
  agent_name: string;
  status: string;
  score: number;
  summary: string;
  key_findings: string[];
  recommendations: string[];
  metadata?: Record<string, any>;
}

export interface ResponseActionItem {
  id: number;
  incident_id?: number;
  action_type: 'BLOCK_IP' | 'LOCK_ACCOUNT' | 'FREEZE_TRANSACTION' | 'REVOKE_SESSION' | 'FORCE_MFA' | 'ISOLATE_DEVICE' | 'ESCALATE_SOC';
  target_entity: string;
  rationale: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'EXECUTED' | 'FAILED';
  recommended_by: string;
  approved_by?: string;
  approved_at?: string;
  audit_comment?: string;
  created_at: string;
}

export interface IncidentItem {
  id: number;
  incident_ref: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'UNDER_INVESTIGATION' | 'CONTAINED' | 'RESOLVED' | 'DISMISSED';
  risk_score: number;
  financial_exposure: number;
  affected_account?: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface IncidentDetail extends IncidentItem {
  timeline: TimelineEvent[];
  graph: AttackGraph;
  risk_breakdown?: RiskBreakdown;
  ai_synthesis?: string;
  agent_results: AgentFinding[];
  response_actions: ResponseActionItem[];
}

export interface ServerItem {
  id: number;
  server_id_ref: string;
  server_name: string;
  environment: string;
  ip_address: string;
  os?: string;
  department?: string;
  criticality: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  monitoring_status: 'ACTIVE' | 'DEGRADED' | 'OFFLINE';
  risk_level: string;
  last_telemetry_at: string;
}

export interface IntegrationAdapter {
  name: string;
  type: string;
  layer: string;
  supported_protocols: string[];
  required_credentials: string[];
  status: 'NOT_CONFIGURED' | 'CONFIGURED' | 'CONNECTED' | 'ERROR' | 'DISCONNECTED';
  description: string;
}

export interface AuditLogItem {
  id: number;
  user_username: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details_json?: Record<string, any>;
  ip_address?: string;
  status: string;
  timestamp: string;
}
