import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowLeft,
  DollarSign,
  User,
  Clock,
  CheckCircle,
  FileDown,
  Lock,
  Copy,
  RefreshCw,
  Share2,
} from 'lucide-react';
import { incidentService, responseService } from '../services/api';
import { IncidentDetail, ResponseActionItem } from '../types';
import { SeverityBadge, RiskScoreBadge } from '../components/Badges';
import { RiskBreakdownCard } from '../components/RiskBreakdownCard';
import { MultiAgentFindingsCard } from '../components/MultiAgentFindingsCard';
import { AttackGraphVisualizer } from '../components/AttackGraphVisualizer';
import { ChronologicalTimeline } from '../components/ChronologicalTimeline';
import { ApprovalModal } from '../components/ApprovalModal';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<IncidentDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAction, setSelectedAction] = useState<ResponseActionItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const loadIncident = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await incidentService.getIncident(parseInt(id, 10));
      setIncident(data);
    } catch (err) {
      console.error('Failed to load incident detail', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncident();
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    if (!incident) return;
    try {
      await incidentService.updateStatus(incident.id, newStatus, `Analyst status change to ${newStatus}`);
      showToast(`Incident status updated to ${newStatus}`);
      await loadIncident();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleActionDecision = async (actionId: number, decision: 'APPROVE' | 'REJECT', comment: string) => {
    try {
      await responseService.submitDecision(actionId, decision, comment);
      showToast(`Mitigation action ${decision === 'APPROVE' ? 'authorized and executed' : 'rejected'}.`);
      await loadIncident();
    } catch (err) {
      console.error('Failed to submit decision', err);
    }
  };

  const handleCopyRef = () => {
    if (!incident) return;
    navigator.clipboard.writeText(incident.incident_ref);
    showToast(`Copied ${incident.incident_ref} to clipboard`);
  };

  const handleExportDossier = () => {
    if (!incident) return;
    const exportText = `INCIDENT INVESTIGATION DOSSIER\nReference: ${incident.incident_ref}\nTitle: ${incident.title}\nSeverity: ${incident.severity}\nRisk Score: ${incident.risk_score}/100\nStatus: ${incident.status}\nAffected Account: ${incident.affected_account || 'N/A'}\nFinancial Exposure: ₹${incident.financial_exposure.toLocaleString()}\nCreated: ${new Date(incident.created_at).toLocaleString()}\n\nAI Synthesis Summary:\n${incident.ai_synthesis || 'N/A'}\n\nMulti-Agent Findings:\n${incident.agent_results?.map((a) => `[${a.agent_name}] Score: ${a.score}/100 - ${a.summary}`).join('\n') || 'None'}`;
    navigator.clipboard.writeText(exportText);
    showToast('Full incident dossier copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm font-mono flex items-center justify-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
        Retrieving Incident Investigation Dossier...
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-200">Incident Not Found</h2>
        <button
          onClick={() => navigate('/incidents')}
          className="px-4 py-2 text-xs font-semibold text-cyan-400 bg-cyan-950/50 border border-cyan-500/40 rounded-lg cursor-pointer"
        >
          Return to Incidents
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-3.5 rounded-lg bg-cyan-950/90 border border-cyan-500/50 text-cyan-300 text-xs flex items-center gap-2 animate-in fade-in sticky top-4 z-40 shadow-xl glow-cyan">
          <CheckCircle className="w-4 h-4 shrink-0 text-cyan-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Back and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/incidents')}
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-300 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Incidents Workspace
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyRef}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:text-cyan-300 hover:bg-cyber-800 transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Ref
          </button>
          <button
            onClick={handleExportDossier}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            Export Dossier
          </button>
          <button
            onClick={loadIncident}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Incident Header Card */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                {incident.incident_ref}
              </span>
              <SeverityBadge severity={incident.severity} size="md" />
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700">
                Status: {incident.status}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-100">{incident.title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <RiskScoreBadge score={incident.risk_score} showBar />
          </div>
        </div>

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-cyber-850 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-mono">Target Account</span>
            <p className="font-mono font-bold text-slate-200">{incident.affected_account || 'N/A'}</p>
          </div>
          <div className="p-3 rounded-lg bg-cyber-850 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-mono">Financial Exposure</span>
            <p className="font-mono font-bold text-emerald-400">₹{incident.financial_exposure.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg bg-cyber-850 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-mono">Correlated Entities</span>
            <p className="font-mono font-bold text-slate-200">{incident.graph?.nodes.length ?? 0} Nodes</p>
          </div>
          <div className="p-3 rounded-lg bg-cyber-850 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-mono">Incident Created</span>
            <p className="font-mono text-slate-300">{new Date(incident.created_at).toLocaleString()}</p>
          </div>
        </div>

        {/* Status Transition Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
          <span className="text-xs text-slate-400 mr-2">Transition Incident Lifecycle:</span>
          {['OPEN', 'UNDER_INVESTIGATION', 'CONTAINED', 'RESOLVED', 'DISMISSED'].map((st) => (
            <button
              key={st}
              onClick={() => handleStatusChange(st)}
              disabled={incident.status === st}
              className={`px-3 py-1 text-[11px] font-mono uppercase rounded transition ${
                incident.status === st
                  ? 'bg-cyan-500 text-cyan-950 font-bold'
                  : 'bg-cyber-850 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Response Actions Pending Approval */}
      {incident.response_actions && incident.response_actions.length > 0 && (
        <div className="glass-panel p-6 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Human-In-The-Loop Response Action Queue
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {incident.response_actions.filter((a) => a.status === 'PENDING_APPROVAL').length} Actions Pending Sign-Off
            </span>
          </div>

          <div className="space-y-3">
            {incident.response_actions.map((act) => (
              <div
                key={act.id}
                className="p-4 rounded-lg bg-cyber-850 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-rose-400">{act.action_type}</span>
                    <span className="text-xs text-slate-400">on Target:</span>
                    <span className="font-mono text-xs text-slate-200 font-semibold">{act.target_entity}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
                      act.status === 'EXECUTED' ? 'bg-emerald-950 text-emerald-400' :
                      act.status === 'REJECTED' ? 'bg-rose-950 text-rose-400' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {act.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{act.rationale}</p>
                  {act.approved_by && (
                    <p className="text-[11px] font-mono text-slate-500">
                      Decided by {act.approved_by} on {act.approved_at ? new Date(act.approved_at).toLocaleString() : ''}
                      {act.audit_comment && ` &bull; Note: "${act.audit_comment}"`}
                    </p>
                  )}
                </div>

                {act.status === 'PENDING_APPROVAL' && (
                  <button
                    onClick={() => {
                      setSelectedAction(act);
                      setIsModalOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow shrink-0"
                  >
                    Review & Authorize &rarr;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explainable Risk Factors */}
      <RiskBreakdownCard breakdown={incident.risk_breakdown} />

      {/* Multi-Agent Findings */}
      <MultiAgentFindingsCard findings={incident.agent_results} />

      {/* Dynamic Graph & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttackGraphVisualizer graph={incident.graph} />
        <ChronologicalTimeline events={incident.timeline} />
      </div>

      {/* Human In The Loop Modal */}
      <ApprovalModal
        action={selectedAction}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAction(null);
        }}
        onConfirm={handleActionDecision}
      />
    </div>
  );
};
