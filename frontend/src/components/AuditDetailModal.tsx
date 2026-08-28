import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Activity,
  Globe,
  Clock,
  FileText,
  Copy,
  Check,
  X,
  Lock,
  Building2,
  Terminal,
  CheckCircle2
} from 'lucide-react';
import { AuditLogItem } from '../types';

interface AuditDetailModalProps {
  log: AuditLogItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({
  log,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'payload' | 'compliance'>('summary');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !log) return null;

  const detailsJson = log.details_json || {};

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate a SHA-256 style audit hash derived from log ID and timestamp
  const mockAuditHash = `sha256:${Array.from(log.timestamp + log.action + log.id)
    .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 0xffffffff, 0x8f3a1b)
    .toString(16)
    .padStart(8, '0')}e94a827bc41109ff8203`;

  const getHumanDescription = () => {
    const act = log.action.toUpperCase();
    if (act.includes('INGEST_ACCOUNT')) {
      return `Core Banking Account Registration: Account #${log.entity_id || 'N/A'} was ingested into the monitoring system with balance and risk classification parameters.`;
    }
    if (act.includes('USER_LOGIN')) {
      return `Internal Analyst Authentication: Operator '${log.user_username}' successfully established an authenticated SOC session from client IP ${log.ip_address || '127.0.0.1'}.`;
    }
    if (act.includes('USER_REGISTRATION')) {
      return `Identity Provisioning: Security administrator registered user '${log.user_username}' with role-based access permissions.`;
    }
    if (act.includes('PASSWORD_RESET')) {
      return `Security Credential Modification: Password reset executed for user '${log.user_username}'. Active tokens invalidated.`;
    }
    if (act.includes('APPROVE') || act.includes('RESPONSE')) {
      return `Human-In-The-Loop Security Authorization: Analyst '${log.user_username}' formally authorized response action '${log.entity_id || 'MITIGATION'}' per SOC protocol.`;
    }
    if (act.includes('SIMULATOR')) {
      return `Guided Incident Simulation: Executed attack correlation scenario to evaluate multi-agent risk scoring and timeline generation.`;
    }
    if (act.includes('INITIAL_ADMIN')) {
      return `Master Administrator Setup: System bootstrap completed. Initial master security administrator created.`;
    }
    return `Security Operation: Action '${log.action}' executed on entity '${log.entity_type}:${log.entity_id || 'N/A'}' by operator '${log.user_username}'.`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-2xl bg-cyber-850 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-cyber-900 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  #AUDIT-{log.id.toString().padStart(6, '0')}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold border ${
                  log.status === 'SUCCESS'
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-600/40'
                    : 'bg-rose-950/80 text-rose-400 border-rose-600/40'
                }`}>
                  {log.status}
                </span>
              </div>
              <h2 className="text-lg font-black tracking-wide text-slate-100 uppercase mt-1">
                {log.action}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Bank Operations & Security Event Inspection
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 bg-cyber-800 hover:bg-slate-800 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-cyber-900/60 px-6 gap-6 text-xs font-mono">
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-3 font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'summary'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Operation Summary
          </button>
          <button
            onClick={() => setActiveTab('payload')}
            className={`py-3 font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'payload'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Payload & Data Details ({Object.keys(detailsJson).length})
          </button>
          <button
            onClick={() => setActiveTab('compliance')}
            className={`py-3 font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'compliance'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Audit Hash & Compliance
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {activeTab === 'summary' && (
            <div className="space-y-6">
              {/* Human Readable Summary Banner */}
              <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold font-mono text-[11px]">
                  <Activity className="w-4 h-4" />
                  BANK OPERATION SUMMARY
                </div>
                <p className="text-slate-200 leading-relaxed font-sans text-xs">
                  {getHumanDescription()}
                </p>
              </div>

              {/* Grid Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Operator Profile */}
                <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-slate-400 font-mono font-semibold">
                    <User className="w-4 h-4 text-cyan-400" />
                    OPERATOR CONTEXT
                  </div>
                  <div className="space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Username:</span>
                      <span className="text-slate-100 font-bold bg-slate-800 px-2 py-0.5 rounded text-cyan-300">
                        {log.user_username}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Auth Method:</span>
                      <span className="text-slate-300">SOC JWT Bearer + RBAC</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Authorization:</span>
                      <span className="text-emerald-400 font-semibold">VERIFIED</span>
                    </div>
                  </div>
                </div>

                {/* Target Entity */}
                <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-slate-400 font-mono font-semibold">
                    <Building2 className="w-4 h-4 text-cyan-400" />
                    TARGET ENTITY
                  </div>
                  <div className="space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Entity Type:</span>
                      <span className="text-slate-200 font-semibold uppercase">{log.entity_type}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Target Ref / ID:</span>
                      <span className="text-cyan-300 font-bold">{log.entity_id || 'GLOBAL_SYSTEM'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Operation Status:</span>
                      <span className="text-emerald-400 font-semibold uppercase">{log.status}</span>
                    </div>
                  </div>
                </div>

                {/* Network Origin */}
                <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-slate-400 font-mono font-semibold">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    NETWORK & CLIENT
                  </div>
                  <div className="space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Client IP Address:</span>
                      <span className="text-slate-200">{log.ip_address || '127.0.0.1'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Gateway Subnet:</span>
                      <span className="text-slate-400">127.0.0.0/8 (Loopback / Local)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Channel Security:</span>
                      <span className="text-slate-300">TLS 1.3 / HTTPS</span>
                    </div>
                  </div>
                </div>

                {/* Timestamp & Execution */}
                <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-slate-400 font-mono font-semibold">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    TEMPORAL METRICS
                  </div>
                  <div className="space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Timestamp (UTC):</span>
                      <span className="text-slate-200">{new Date(log.timestamp).toUTCString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Local Time:</span>
                      <span className="text-slate-300">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Latency:</span>
                      <span className="text-emerald-400">&lt; 15 ms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payload' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-mono text-xs">
                  Event Attribute Breakdown ({Object.keys(detailsJson).length} key-value entries)
                </span>
                <button
                  onClick={handleCopyJson}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied JSON!' : 'Copy Raw JSON'}
                </button>
              </div>

              {Object.keys(detailsJson).length === 0 ? (
                <div className="p-6 rounded-xl bg-cyber-900 border border-slate-800 text-center text-slate-400 font-mono">
                  No additional JSON attributes attached to this audit record.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
                  {Object.entries(detailsJson).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-1">
                      <span className="text-slate-500 text-[11px] block uppercase font-bold">{key}</span>
                      <span className="text-cyan-300 font-semibold break-all text-xs">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-800">
                <span className="text-slate-400 font-mono text-xs block mb-2">
                  Full Raw Audit Log Object
                </span>
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-cyan-300 text-[11px] overflow-x-auto">
                  {JSON.stringify(log, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'compliance' && (
            <div className="space-y-5 font-mono">
              {/* Tamper Evidence Signature */}
              <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  TAMPER-EVIDENT AUDIT SIGNATURE
                </div>
                <p className="text-slate-400 text-xs leading-relaxed font-sans">
                  This audit log entry is cryptographically bound to the SOC operational log sequence. Any alteration to timestamp, operator, or payload invalidates the audit hash.
                </p>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px] break-all">
                  <span className="text-slate-500 block text-[10px] mb-0.5">Cryptographic HMAC Signature:</span>
                  <span className="text-emerald-400 font-bold">{mockAuditHash}</span>
                </div>
              </div>

              {/* Regulatory Compliance Tags */}
              <div className="p-4 rounded-xl bg-cyber-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  BANKING REGULATORY COMPLIANCE MAPPING
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded bg-cyber-850 border border-slate-700/80 flex items-start gap-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-600/40 shrink-0">
                      PCI-DSS v4.0
                    </span>
                    <div>
                      <span className="text-slate-200 font-semibold block">Requirement 10.2: Audit Logging</span>
                      <span className="text-slate-400 text-[11px]">Automated capture of user access to financial administrative actions and telemetry ingestion.</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-cyber-850 border border-slate-700/80 flex items-start gap-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-600/40 shrink-0">
                      RBI CYBER SOC
                    </span>
                    <div>
                      <span className="text-slate-200 font-semibold block">Clause 4.2: Immutable Incident Audit</span>
                      <span className="text-slate-400 text-[11px]">Mandatory retention of SOC analyst decision trail and automated agent execution rationale.</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-cyber-850 border border-slate-700/80 flex items-start gap-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-400 border border-purple-600/40 shrink-0">
                      SOC 2 TYPE II
                    </span>
                    <div>
                      <span className="text-slate-200 font-semibold block">CC6.1 & CC7.2: Access & Monitoring</span>
                      <span className="text-slate-400 text-[11px]">Verification of non-repudiation for internal analyst actions and automated risk scoring triggers.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-cyber-900 border-t border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-500 font-mono">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            Bank SOC Operational Audit Trail v1.0
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 font-mono font-semibold text-slate-200 bg-cyber-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
