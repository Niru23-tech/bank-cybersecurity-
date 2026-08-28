import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Server, ShieldAlert, Cpu, Activity, RefreshCw, PlusCircle } from 'lucide-react';
import { serverService } from '../services/api';
import { ServerItem } from '../types';
import { EmptyState } from '../components/EmptyState';
import { SeverityBadge } from '../components/Badges';

export const ServerMonitoringPage: React.FC = () => {
  const navigate = useNavigate();
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedServer, setSelectedServer] = useState<ServerItem | null>(null);
  const [serverEvents, setServerEvents] = useState<any[]>([]);

  const loadServers = async () => {
    setLoading(true);
    try {
      const data = await serverService.listServers();
      setServers(data);
      if (data.length > 0 && !selectedServer) {
        setSelectedServer(data[0]);
      }
    } catch (err) {
      console.error('Failed to load servers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServers();
  }, []);

  useEffect(() => {
    if (selectedServer) {
      serverService.getServerEvents(selectedServer.server_id_ref).then(setServerEvents).catch(console.error);
    }
  }, [selectedServer]);

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            Server & Infrastructure Monitoring
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Bank core servers, payment switches, and DMZ nodes &bull; Telemetry correlated from EDR/SIEM
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/ingestion')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Register Server
          </button>
          <button
            onClick={loadServers}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {servers.length === 0 ? (
        <EmptyState
          title="No registered servers available"
          description="Zero infrastructure servers are registered. You can manually register banking servers (e.g. Core Banking Master, Payment Switch) in the Data Ingestion Center."
          icon="database"
          actionLabel="Register Server in Ingestion Center"
          onAction={() => navigate('/ingestion')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Server List */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Registered Servers ({servers.length})
            </h3>
            {servers.map((srv) => (
              <div
                key={srv.id}
                onClick={() => setSelectedServer(srv)}
                className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                  selectedServer?.id === srv.id
                    ? 'bg-cyber-850 border-cyan-500/50 glow-cyan'
                    : 'glass-panel border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-100">{srv.server_name}</span>
                  <SeverityBadge severity={srv.criticality} size="sm" />
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>{srv.server_id_ref}</span>
                  <span className="text-cyan-400">{srv.ip_address}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-800">
                  <span className="uppercase">{srv.environment}</span>
                  <span className="text-emerald-400 font-mono">Status: {srv.monitoring_status}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Selected Server Details & Connected Alerts */}
          {selectedServer && (
            <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-100">{selectedServer.server_name}</h2>
                  <p className="text-xs font-mono text-cyan-400">
                    ID: {selectedServer.server_id_ref} &bull; IP: {selectedServer.ip_address}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={selectedServer.criticality} size="md" />
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-0.5">
                  <span className="text-slate-500">Environment</span>
                  <p className="font-mono text-slate-200">{selectedServer.environment}</p>
                </div>
                <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-0.5">
                  <span className="text-slate-500">Operating System</span>
                  <p className="font-mono text-slate-200">{selectedServer.os || 'Linux'}</p>
                </div>
                <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-0.5">
                  <span className="text-slate-500">Department</span>
                  <p className="font-mono text-slate-200">{selectedServer.department || 'Infrastructure'}</p>
                </div>
                <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-0.5">
                  <span className="text-slate-500">Last Telemetry</span>
                  <p className="font-mono text-slate-200">
                    {new Date(selectedServer.last_telemetry_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              {/* Connected Security Events */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Targeted Security Events & Telemetry
                </h3>
                {serverEvents.length === 0 ? (
                  <div className="p-6 rounded-lg bg-cyber-900/60 border border-slate-800 text-center text-xs text-slate-400">
                    No active security events targeted at this server.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {serverEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-lg bg-cyber-850 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-200">{ev.event_type}</span>
                            <SeverityBadge severity={ev.severity} size="sm" />
                          </div>
                          <p className="text-slate-400">{ev.description}</p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          {new Date(ev.timestamp).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
