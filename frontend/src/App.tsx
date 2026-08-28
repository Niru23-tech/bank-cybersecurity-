import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { IngestionCenterPage } from './pages/IngestionCenterPage';
import { InvestigationSimulatorPage } from './pages/InvestigationSimulatorPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { IncidentDetailPage } from './pages/IncidentDetailPage';
import { ResponseCenterPage } from './pages/ResponseCenterPage';
import { ServerMonitoringPage } from './pages/ServerMonitoringPage';
import { IntegrationsHubPage } from './pages/IntegrationsHubPage';
import { AuditLogsPage } from './pages/AuditLogsPage';

const ProtectedLayout: React.FC = () => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-900 flex items-center justify-center text-cyan-400 font-mono text-xs">
        Initializing Secure Security Console...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-cyber-900 text-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto min-h-screen">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/ingestion" element={<IngestionCenterPage />} />
          <Route path="/simulator" element={<InvestigationSimulatorPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/responses" element={<ResponseCenterPage />} />
          <Route path="/servers" element={<ServerMonitoringPage />} />
          <Route path="/integrations" element={<IntegrationsHubPage />} />
          <Route path="/audit" element={<AuditLogsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
