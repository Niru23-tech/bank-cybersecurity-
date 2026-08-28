import React from 'react';
import { Shield, Info, AlertTriangle } from 'lucide-react';
import { RiskBreakdown } from '../types';
import { SeverityBadge, RiskScoreBadge } from './Badges';

interface RiskBreakdownCardProps {
  breakdown?: RiskBreakdown | null;
}

export const RiskBreakdownCard: React.FC<RiskBreakdownCardProps> = ({ breakdown }) => {
  if (!breakdown) {
    return (
      <div className="glass-panel p-6 rounded-xl text-center text-slate-400 text-sm">
        No risk breakdown analysis available.
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-xl border border-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-semibold text-slate-100">Explainable Risk Analysis & Contributors</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Behavioral Baseline: <span className="text-cyan-300 font-mono">{breakdown.baseline_status}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SeverityBadge severity={breakdown.risk_level} size="md" />
          <RiskScoreBadge score={breakdown.total_score} />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {breakdown.factors.length === 0 ? (
          <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-xs text-emerald-400 flex items-center gap-2">
            <Info className="w-4 h-4" />
            No adverse risk factors identified in active telemetry. Baseline conformity is high.
          </div>
        ) : (
          breakdown.factors.map((factor, index) => (
            <div
              key={index}
              className="p-3.5 rounded-lg bg-cyber-850 border border-slate-800 hover:border-slate-700 transition flex flex-col md:flex-row md:items-start justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-200">{factor.title}</span>
                  <SeverityBadge severity={factor.severity} size="sm" />
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">
                    {factor.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{factor.evidence}</p>
              </div>
              <div className="flex items-center gap-1 self-start shrink-0 font-mono text-xs font-bold text-rose-400 bg-rose-950/40 px-2 py-1 rounded border border-rose-900/40">
                <span>+{factor.points} pts</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <span>Scoring Mode: Additive Rule & Anomaly Matrix (Max 100)</span>
        <span className="font-mono font-semibold text-slate-200">
          Sum of Factors: {breakdown.factors.reduce((acc, f) => acc + f.points, 0)} pts &rarr; Normalized: {breakdown.total_score}
        </span>
      </div>
    </div>
  );
};
