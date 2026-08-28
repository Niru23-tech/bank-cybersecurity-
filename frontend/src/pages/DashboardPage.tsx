import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  AlertTriangle,
  CreditCard,
  DollarSign,
  Network,
  CheckCircle,
  Activity,
  PlusCircle,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import { dashboardService } from '../services/api';
import { DashboardStats, TelemetryFeedItem } from '../types';
import { EmptyState } from '../components/EmptyState';
import { SeverityBadge } from '../components/Badges';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [feed, setFeed] = useState<TelemetryFeedItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, feedData] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentFeed(),
      ]);
      setStats(statsData);
      setFeed(feedData);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
              Security Operations Center
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/40 glow-cyan">
              LIVE SOC
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Threat Correlation & Fraud Intelligence &bull; Zero Demo Data Active
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => navigate('/simulator')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan"
          >
            <PlayCircle className="w-4 h-4" />
            Attack Simulator
          </button>
          <button
            onClick={() => navigate('/ingestion')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-200 bg-cyber-800 border border-slate-700 rounded-lg hover:bg-cyber-700 transition"
          >
            <PlusCircle className="w-4 h-4" />
            Manual Ingestion
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Monitored Accounts */}
        <div
          onClick={() => navigate('/ingestion')}
          title="Click to manage and ingest monitored accounts"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-cyan-500/40 hover:glow-cyan transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-cyan-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Monitored Accounts</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100 group-hover:text-cyan-200">
            {stats?.monitored_accounts_count ?? 0}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-cyan-400/80">
            {stats?.monitored_accounts_count === 0 ? 'No monitored accounts &rarr;' : 'Authoritative registered &rarr;'}
          </p>
        </div>

        {/* Active Incidents */}
        <div
          onClick={() => navigate('/incidents')}
          title="Click to view all active security and fraud incidents"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-rose-500/50 hover:shadow-rose-950/40 transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Incidents</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-rose-400">
            {stats?.active_incidents_count ?? 0}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-rose-400">
            {stats?.active_incidents_count === 0 ? 'No active incidents &rarr;' : 'Requires investigation &rarr;'}
          </p>
        </div>

        {/* Suspicious Transactions */}
        <div
          onClick={() => navigate('/incidents')}
          title="Click to view incidents with suspicious transaction flags"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-amber-500/50 hover:shadow-amber-950/40 transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-amber-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Suspicious Tx</span>
            <CreditCard className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-amber-400">
            {stats?.suspicious_transactions_count ?? 0}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-amber-400">
            {stats?.suspicious_transactions_count === 0 ? 'No flagged transactions &rarr;' : 'Flagged or Frozen &rarr;'}
          </p>
        </div>

        {/* Critical Threats */}
        <div
          onClick={() => navigate('/incidents')}
          title="Click to investigate high-risk threats and indicators"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-rose-500/50 hover:shadow-rose-950/40 transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Critical Threats</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100 group-hover:text-rose-300">
            {stats?.critical_threats_count ?? 0}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-rose-400">
            {stats?.critical_threats_count === 0 ? 'No active IOC indicators &rarr;' : 'High severity IOCs &rarr;'}
          </p>
        </div>

        {/* Financial Exposure */}
        <div
          onClick={() => navigate('/incidents')}
          title="Click to inspect financial risk exposure"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-emerald-500/50 hover:shadow-emerald-950/40 transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Financial Exposure</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-400 truncate">
            ₹{(stats?.financial_exposure_total ?? 0).toLocaleString()}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-emerald-400">
            {stats?.financial_exposure_total === 0 ? '₹0 exposure at risk &rarr;' : 'Cumulative risk &rarr;'}
          </p>
        </div>

        {/* Data Sources */}
        <div
          onClick={() => navigate('/integrations')}
          title="Click to view bank enterprise connector hub"
          className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-cyan-500/40 hover:glow-cyan transition cursor-pointer space-y-2 group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-cyan-300">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Connected Sources</span>
            <Network className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100 group-hover:text-cyan-200">
            {stats?.connected_data_sources_count ?? 0} / {stats?.total_data_sources_count ?? 7}
          </div>
          <p className="text-[10px] text-slate-500 font-mono group-hover:text-cyan-400">
            {stats?.connected_data_sources_count === 0 ? 'Manual Ingestion Mode &rarr;' : 'Connectors Active &rarr;'}
          </p>
        </div>
      </div>

      {/* Main Grid: Telemetry Feed & Quick Ingestion status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Telemetry Feed (2 cols) */}
        <div className="lg:col-span-2 glass-panel rounded-xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
                Live Security Telemetry Stream
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {feed.length > 0 ? `${feed.length} Recorded Checkpoints` : 'Telemetry Idle'}
            </span>
          </div>

          {feed.length === 0 ? (
            <EmptyState
              title="No security telemetry available"
              description="The platform is running in clean zero-seed mode. Ingest manual accounts, logins, transactions, or run the Investigation Simulator to process live telemetry."
              icon="activity"
              actionLabel="Open Attack Simulator"
              onAction={() => navigate('/simulator')}
            />
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {feed.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-lg bg-cyber-850 border border-slate-800 hover:border-slate-700 transition flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200">{item.title}</span>
                      <SeverityBadge severity={item.severity} size="sm" />
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded">
                        {item.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 block">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-[9px] font-mono uppercase text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-900/40">
                      {item.source}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side Panel: Security Health & Unapproved Actions */}
        <div className="space-y-6">
          {/* Pending Response Actions Card */}
          <div className="glass-panel rounded-xl border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
                Pending Response Actions
              </h3>
              <span className="text-xs font-mono font-bold text-rose-400">
                {stats?.unresolved_responses_count ?? 0}
              </span>
            </div>

            {stats?.unresolved_responses_count === 0 ? (
              <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-xs text-emerald-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                All proposed mitigation actions are resolved or authorized.
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  You have <span className="font-bold text-rose-400">{stats?.unresolved_responses_count}</span> mitigation action(s) awaiting Human-in-the-Loop approval.
                </p>
                <button
                  onClick={() => navigate('/responses')}
                  className="w-full py-2 text-xs font-semibold text-rose-300 bg-rose-950/40 border border-rose-600/40 rounded-lg hover:bg-rose-900/50 transition"
                >
                  Review Pending Responses &rarr;
                </button>
              </div>
            )}
          </div>

          {/* External Integrations Summary */}
          <div className="glass-panel rounded-xl border border-slate-800 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Integration Architecture
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Clean adapters are prepared in <code className="text-cyan-300">backend/app/integrations/</code> for Core Banking, Switch, IAM, SIEM, and Firewalls.
            </p>
            <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 text-[11px] text-amber-300/90 font-mono">
              Status: External integrations not configured (Development Manual Mode).
            </div>
            <button
              onClick={() => navigate('/integrations')}
              className="w-full py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition"
            >
              View Connector Blueprints
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
