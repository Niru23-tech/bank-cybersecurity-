import axios from 'axios';
import {
  User,
  FirstTimeSetupStatus,
  DashboardStats,
  TelemetryFeedItem,
  AccountItem,
  IncidentItem,
  IncidentDetail,
  ResponseActionItem,
  ServerItem,
  IntegrationAdapter,
  AuditLogItem,
  RiskBreakdown,
  AttackGraph
} from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bank_cybersec_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('bank_cybersec_token');
        localStorage.removeItem('bank_cybersec_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  getSetupStatus: () => api.get<FirstTimeSetupStatus>('/auth/setup-status').then((r) => r.data),
  setupAdmin: (data: any) => api.post<User>('/auth/setup-admin', data).then((r) => r.data),
  register: (data: any) => api.post<User>('/auth/register', data).then((r) => r.data),
  resetPassword: (data: any) => api.post<{ status: string; message: string }>('/auth/reset-password', data).then((r) => r.data),
  login: (data: any) => api.post<{ access_token: string; user: User }>('/auth/login', data).then((r) => r.data),
  getMe: () => api.get<User>('/auth/me').then((r) => r.data),
};

// Dashboard Services
export const dashboardService = {
  getStats: () => api.get<DashboardStats>('/dashboard/stats').then((r) => r.data),
  getRecentFeed: () => api.get<TelemetryFeedItem[]>('/dashboard/recent-feed').then((r) => r.data),
};

// Ingestion Services
export const ingestionService = {
  getAccounts: () => api.get<AccountItem[]>('/ingestion/accounts').then((r) => r.data),
  createAccount: (data: any) => api.post('/ingestion/account', data).then((r) => r.data),
  createUserProfile: (data: any) => api.post('/ingestion/user-profile', data).then((r) => r.data),
  createDevice: (data: any) => api.post('/ingestion/device', data).then((r) => r.data),
  createIPAddress: (data: any) => api.post('/ingestion/ip-address', data).then((r) => r.data),
  createServer: (data: any) => api.post('/ingestion/server', data).then((r) => r.data),
  createLoginEvent: (data: any) => api.post('/ingestion/login', data).then((r) => r.data),
  createTransaction: (data: any) => api.post('/ingestion/transaction', data).then((r) => r.data),
  createSecurityEvent: (data: any) => api.post('/ingestion/security-event', data).then((r) => r.data),
  createThreatIndicator: (data: any) => api.post('/ingestion/threat-indicator', data).then((r) => r.data),
};

// Simulator Services
export const simulatorService = {
  executeScenario: (data: any) => api.post<IncidentDetail>('/simulator/execute-scenario', data).then((r) => r.data),
};

// Analytics & Correlation Services
export const analyticsService = {
  analyzeIncident: (data: any) => api.post<IncidentDetail>('/analytics/analyze-incident', data).then((r) => r.data),
  getBaseline: (accountNum: string) => api.get<any>(`/analytics/baseline/${accountNum}`).then((r) => r.data),
  getCorrelationGraph: (accountNum: string) => api.get<AttackGraph>(`/analytics/correlation-graph/${accountNum}`).then((r) => r.data),
};

// Incident Services
export const incidentService = {
  listIncidents: (status?: string) => api.get<IncidentItem[]>('/incidents/', { params: { status_filter: status } }).then((r) => r.data),
  getIncident: (id: number) => api.get<IncidentDetail>(`/incidents/${id}`).then((r) => r.data),
  updateStatus: (id: number, status: string, comment?: string) =>
    api.patch<IncidentItem>(`/incidents/${id}/status`, { status, comment }).then((r) => r.data),
};

// Response Services (Human-in-the-Loop)
export const responseService = {
  listResponses: (status?: string) => api.get<ResponseActionItem[]>('/responses/', { params: { status_filter: status } }).then((r) => r.data),
  submitDecision: (id: number, decision: 'APPROVE' | 'REJECT', comment?: string) =>
    api.post<ResponseActionItem>(`/responses/${id}/decision`, { decision, comment }).then((r) => r.data),
};

// Server Monitoring Services
export const serverService = {
  listServers: () => api.get<ServerItem[]>('/servers/').then((r) => r.data),
  getServerEvents: (id: string) => api.get<any[]>(`/servers/${id}/events`).then((r) => r.data),
};

// Integrations Hub Services
export const integrationService = {
  listIntegrations: () => api.get<IntegrationAdapter[]>('/integrations/').then((r) => r.data),
  testConnection: (adapterType: string) => api.post<any>(`/integrations/${adapterType}/test-connection`).then((r) => r.data),
  connectAllSandbox: () => api.post<any>('/integrations/connect-all-sandbox').then((r) => r.data),
  disconnectAll: () => api.post<any>('/integrations/disconnect-all').then((r) => r.data),
  configureAdapter: (adapterType: string, payload: any) => api.post<any>(`/integrations/${adapterType}/configure`, payload).then((r) => r.data),
  disconnectAdapter: (adapterType: string) => api.post<any>(`/integrations/${adapterType}/disconnect`).then((r) => r.data),
};

// Audit Logs Services
export const auditService = {
  getLogs: (limit = 50, filter?: string) => api.get<AuditLogItem[]>('/audit/', { params: { limit, action_filter: filter } }).then((r) => r.data),
};
