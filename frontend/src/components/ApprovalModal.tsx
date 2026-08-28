import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { ResponseActionItem } from '../types';

interface ApprovalModalProps {
  action: ResponseActionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: number, decision: 'APPROVE' | 'REJECT', comment: string) => Promise<void>;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  action,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!isOpen || !action) return null;

  const handleDecision = async (decision: 'APPROVE' | 'REJECT') => {
    setSubmitting(true);
    try {
      await onConfirm(action.id, decision, comment);
      setComment('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-cyber-850 border border-slate-700 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-700/80">
          <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Human-In-The-Loop Security Authorization</h3>
            <p className="text-xs text-slate-400">Mandatory security analyst sign-off before destructive execution</p>
          </div>
        </div>

        <div className="space-y-3 p-4 rounded-lg bg-cyber-900 border border-slate-800 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Proposed Mitigation:</span>
            <span className="font-mono font-bold text-rose-400">{action.action_type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Target Entity:</span>
            <span className="font-mono font-semibold text-slate-200">{action.target_entity}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Recommended By:</span>
            <span className="font-mono text-cyan-400">{action.recommended_by}</span>
          </div>
          <div className="pt-2 border-t border-slate-800">
            <span className="text-slate-400 block mb-1">AI Rationale:</span>
            <p className="text-slate-300 italic">{action.rationale}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Analyst Audit Sign-Off Notes / Justification:
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="e.g., Reviewed attack graph and confirmed rogue IP origin. Approved account restriction per SOC SOP-402."
            rows={3}
            className="w-full text-xs p-3 rounded-lg bg-cyber-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleDecision('REJECT')}
            disabled={submitting}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-600/40 rounded-lg hover:bg-rose-900/50 transition"
          >
            <XCircle className="w-4 h-4" />
            Reject Action
          </button>
          <button
            type="button"
            onClick={() => handleDecision('APPROVE')}
            disabled={submitting}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition shadow"
          >
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Executing...' : 'Authorize & Execute'}
          </button>
        </div>
      </div>
    </div>
  );
};
