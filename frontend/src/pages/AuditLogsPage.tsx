import React, { useState, useEffect } from 'react';
import { History, Search, Filter, RefreshCw, ShieldCheck, User, Download, FileSpreadsheet, Eye, Info } from 'lucide-react';
import { auditService } from '../services/api';
import { AuditLogItem } from '../types';
import { EmptyState } from '../components/EmptyState';
import { AuditDetailModal } from '../components/AuditDetailModal';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await auditService.getLogs(100, searchTerm || undefined);
      setLogs(data);
    } catch (err) {
      console.error('Failed to load audit logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [searchTerm]);

  const handleOpenInspector = (log: AuditLogItem) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['ID', 'Timestamp', 'Operator', 'Action', 'Entity Type', 'Target Ref', 'Client IP', 'Status'];
    const rows = logs.map((l) => [
      l.id,
      new Date(l.timestamp).toISOString(),
      `"${l.user_username}"`,
      `"${l.action}"`,
      `"${l.entity_type}"`,
      `"${l.entity_id || ''}"`,
      `"${l.ip_address || ''}"`,
      `"${l.status}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `soc_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filterChips = ['ALL', 'LOGIN', 'INGEST', 'APPROVE', 'SIMULATOR', 'STATUS'];

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            Security Operations Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-evident, immutable audit trail of analyst decisions, response actions, and ingested telemetry
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={loadLogs}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Search and Filter Chips */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Action (e.g. INGEST, APPROVE, LOGIN, SIMULATOR)..."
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
          <span className="text-xs font-mono text-slate-400 shrink-0">
            {logs.length} Audit Events
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
          <span className="text-[11px] text-slate-500 mr-1">Quick Action Filters:</span>
          {filterChips.map((chip) => (
            <button
              key={chip}
              onClick={() => setSearchTerm(chip === 'ALL' ? '' : chip)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-semibold transition cursor-pointer ${
                (chip === 'ALL' && !searchTerm) || searchTerm.toUpperCase().includes(chip)
                  ? 'bg-cyan-500 text-cyan-950 font-bold'
                  : 'bg-cyber-900 text-slate-400 hover:text-slate-200 border border-slate-700/60'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Helper Banner */}
      <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between text-xs text-cyan-300 font-mono">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>Click any <strong>Operator</strong>, <strong>Action</strong>, or <strong>Row</strong> to inspect full bank operation details, payloads, and compliance signatures.</span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-900/60 border border-cyan-500/40 text-cyan-200">
          INTERACTIVE INSPECTOR ENABLED
        </span>
      </div>

      {/* Logs Table */}
      {logs.length === 0 ? (
        <EmptyState
          title="No audit log entries recorded"
          description="Zero operations logged in audit database. Logins, data ingestion, and analyst response decisions will automatically populate this audit trail."
          icon="activity"
        />
      ) : (
        <div className="glass-panel rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cyber-850 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Operator</th>
                  <th className="p-3.5">Action</th>
                  <th className="p-3.5">Entity Type</th>
                  <th className="p-3.5">Target Ref</th>
                  <th className="p-3.5">Client IP</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => handleOpenInspector(log)}
                    className="hover:bg-cyan-950/30 transition cursor-pointer group"
                  >
                    <td className="p-3.5 text-slate-400 whitespace-nowrap group-hover:text-slate-200">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInspector(log);
                        }}
                        className="flex items-center gap-1.5 text-slate-200 font-semibold px-2 py-1 rounded bg-slate-800/80 border border-slate-700 hover:border-cyan-500 hover:text-cyan-300 transition cursor-pointer"
                        title="Click to view operator details"
                      >
                        <User className="w-3.5 h-3.5 text-cyan-400" />
                        {log.user_username}
                      </button>
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInspector(log);
                        }}
                        className="px-2 py-1 rounded font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-900/90 hover:border-cyan-400 hover:text-white transition cursor-pointer"
                        title="Click to view action payload details"
                      >
                        {log.action}
                      </button>
                    </td>
                    <td className="p-3.5 text-slate-400">{log.entity_type}</td>
                    <td className="p-3.5 text-slate-300 font-semibold">{log.entity_id || 'N/A'}</td>
                    <td className="p-3.5 text-slate-500">{log.ip_address || '127.0.0.1'}</td>
                    <td className="p-3.5">
                      <span className="text-[10px] px-2 py-0.5 rounded uppercase font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-600/40">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-cyan-400 bg-cyber-900 border border-cyan-500/30 rounded-lg group-hover:bg-cyan-500 group-hover:text-cyan-950 transition">
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspector Modal */}
      <AuditDetailModal
        log={selectedLog}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

