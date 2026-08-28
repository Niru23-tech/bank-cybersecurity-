import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Search, Filter, ShieldAlert, ArrowRight, RefreshCw } from 'lucide-react';
import { incidentService } from '../services/api';
import { IncidentItem } from '../types';
import { EmptyState } from '../components/EmptyState';
import { SeverityBadge, RiskScoreBadge } from '../components/Badges';

export const IncidentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await incidentService.listIncidents(statusFilter || undefined);
      setIncidents(data);
    } catch (err) {
      console.error('Failed to load incidents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, [statusFilter]);

  const filteredIncidents = incidents.filter(
    (inc) =>
      inc.incident_ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inc.affected_account && inc.affected_account.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            Incidents & Investigation Workspace
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Correlated cyber security & financial fraud incidents requiring analyst resolution
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/simulator')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Launch Simulator
          </button>
          <button
            onClick={loadIncidents}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by Incident Ref (e.g. INC-2026...), Account ID, or Title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-8 py-2 rounded-lg bg-cyber-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-white px-1"
            >
              &times;
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs py-2 px-3 rounded-lg bg-cyber-900 border border-slate-700 text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="UNDER_INVESTIGATION">UNDER_INVESTIGATION</option>
            <option value="CONTAINED">CONTAINED</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="DISMISSED">DISMISSED</option>
          </select>
        </div>
      </div>

      {/* Incident List */}
      {filteredIncidents.length === 0 ? (
        <EmptyState
          title="No active incidents"
          description="There are currently zero security or fraud incidents in the database. Ingest telemetry or run the Attack Simulator to trigger AI correlation."
          icon="shield"
          actionLabel="Open Attack Simulator"
          onAction={() => navigate('/simulator')}
        />
      ) : (
        <div className="space-y-3">
          {filteredIncidents.map((inc) => (
            <div
              key={inc.id}
              onClick={() => navigate(`/incidents/${inc.id}`)}
              className="glass-panel p-5 rounded-xl border border-slate-800 hover:border-cyan-500/40 hover:glow-cyan transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-cyan-400">{inc.incident_ref}</span>
                  <SeverityBadge severity={inc.severity} size="sm" />
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {inc.status}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-100">{inc.title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
                  {inc.affected_account && <span>Account: <span className="text-slate-200">{inc.affected_account}</span></span>}
                  <span>Exposure: <span className="text-emerald-400">₹{inc.financial_exposure.toLocaleString()}</span></span>
                  <span>Created: {new Date(inc.created_at).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <RiskScoreBadge score={inc.risk_score} />
                <div className="p-2 rounded-lg bg-cyber-800 text-slate-400 hover:text-cyan-300 transition">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
