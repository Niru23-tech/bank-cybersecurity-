import React, { useState, useEffect } from 'react';
import { CheckSquare, ShieldCheck, Filter, RefreshCw, AlertOctagon } from 'lucide-react';
import { responseService } from '../services/api';
import { ResponseActionItem } from '../types';
import { EmptyState } from '../components/EmptyState';
import { ApprovalModal } from '../components/ApprovalModal';

export const ResponseCenterPage: React.FC = () => {
  const [actions, setActions] = useState<ResponseActionItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING_APPROVAL');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAction, setSelectedAction] = useState<ResponseActionItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const loadActions = async () => {
    setLoading(true);
    try {
      const data = await responseService.listResponses(statusFilter || undefined);
      setActions(data);
    } catch (err) {
      console.error('Failed to load response actions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActions();
  }, [statusFilter]);

  const handleDecision = async (actionId: number, decision: 'APPROVE' | 'REJECT', comment: string) => {
    try {
      await responseService.submitDecision(actionId, decision, comment);
      await loadActions();
    } catch (err) {
      console.error('Failed to submit decision', err);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            Human-in-the-Loop Mitigation Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            AI recommendations strictly gated behind mandatory security analyst review and sign-off
          </p>
        </div>

        <button
          onClick={loadActions}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-300">Filter by Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs py-1.5 px-3 rounded-lg bg-cyber-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value="">All Actions</option>
            <option value="PENDING_APPROVAL">PENDING_APPROVAL (Action Required)</option>
            <option value="EXECUTED">EXECUTED (Authorized)</option>
            <option value="REJECTED">REJECTED (Declined)</option>
          </select>
        </div>

        <span className="text-xs font-mono text-slate-400">
          Showing {actions.length} Action Records
        </span>
      </div>

      {/* Action Cards */}
      {actions.length === 0 ? (
        <EmptyState
          title="No response actions matching filter"
          description="There are currently no mitigation actions in this queue. When incidents exceed risk thresholds, the AI Response Agent will propose targeted mitigations here."
          icon="shield"
        />
      ) : (
        <div className="space-y-3">
          {actions.map((act) => (
            <div
              key={act.id}
              className="glass-panel p-5 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs text-rose-400 bg-rose-950/40 px-2.5 py-1 rounded border border-rose-900/40">
                    {act.action_type}
                  </span>
                  <span className="text-xs text-slate-400">Target Entity:</span>
                  <span className="font-mono text-xs text-slate-100 font-semibold">{act.target_entity}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
                      act.status === 'EXECUTED'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                        : act.status === 'REJECTED'
                        ? 'bg-rose-950 text-rose-400 border border-rose-800/40'
                        : 'bg-amber-950 text-amber-400 border border-amber-800/40 animate-pulse'
                    }`}
                  >
                    {act.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{act.rationale}</p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 font-mono pt-1">
                  <span>Recommended: {new Date(act.created_at).toLocaleString()}</span>
                  <span>By: {act.recommended_by}</span>
                  {act.approved_by && (
                    <span className="text-cyan-400 font-semibold">
                      Analyst Decision: {act.approved_by} on {act.approved_at ? new Date(act.approved_at).toLocaleString() : ''}
                      {act.audit_comment ? ` ("${act.audit_comment}")` : ''}
                    </span>
                  )}
                </div>
              </div>

              {act.status === 'PENDING_APPROVAL' && (
                <button
                  onClick={() => {
                    setSelectedAction(act);
                    setIsModalOpen(true);
                  }}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan shrink-0"
                >
                  Review & Authorize &rarr;
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <ApprovalModal
        action={selectedAction}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAction(null);
        }}
        onConfirm={handleDecision}
      />
    </div>
  );
};
