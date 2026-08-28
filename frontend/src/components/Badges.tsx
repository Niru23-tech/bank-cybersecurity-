import React from 'react';
import clsx from 'clsx';

interface SeverityBadgeProps {
  severity: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, size = 'sm' }) => {
  const sev = (severity || 'LOW').toUpperCase();

  const getStyle = () => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-rose-950/60 text-rose-400 border-rose-500/40 glow-rose';
      case 'HIGH':
        return 'bg-rose-900/40 text-rose-300 border-rose-600/30';
      case 'MEDIUM':
        return 'bg-amber-950/60 text-amber-400 border-amber-500/40';
      case 'LOW':
      case 'CLEAN':
        return 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5 font-bold',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center uppercase font-mono tracking-wider rounded-md border',
        getStyle(),
        sizeClasses[size]
      )}
    >
      {sev}
    </span>
  );
};

interface RiskScoreBadgeProps {
  score: number;
  showBar?: boolean;
}

export const RiskScoreBadge: React.FC<RiskScoreBadgeProps> = ({ score, showBar = false }) => {
  let color = 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40';
  let barColor = 'bg-emerald-500';

  if (score >= 80) {
    color = 'text-rose-400 border-rose-500/40 bg-rose-950/60 glow-rose';
    barColor = 'bg-rose-500';
  } else if (score >= 60) {
    color = 'text-rose-300 border-rose-600/30 bg-rose-900/40';
    barColor = 'bg-rose-400';
  } else if (score >= 30) {
    color = 'text-amber-400 border-amber-500/40 bg-amber-950/40';
    barColor = 'bg-amber-400';
  }

  return (
    <div className="flex flex-col items-center">
      <div className={clsx('px-3 py-1 rounded-lg border font-mono font-bold text-sm', color)}>
        Risk: {score}/100
      </div>
      {showBar && (
        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
          <div className={clsx('h-full transition-all duration-500', barColor)} style={{ width: `${score}%` }} />
        </div>
      )}
    </div>
  );
};
