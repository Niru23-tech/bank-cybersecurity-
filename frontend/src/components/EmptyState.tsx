import React from 'react';
import { ShieldAlert, Database, Activity, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: 'shield' | 'database' | 'activity' | 'inbox';
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'inbox',
  actionLabel,
  onAction,
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'shield':
        return <ShieldAlert className="w-12 h-12 text-cyan-400/60" />;
      case 'database':
        return <Database className="w-12 h-12 text-slate-500/60" />;
      case 'activity':
        return <Activity className="w-12 h-12 text-cyan-400/60" />;
      default:
        return <Inbox className="w-12 h-12 text-slate-500/60" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-800 rounded-xl bg-cyber-850/40 my-4">
      <div className="p-4 rounded-2xl bg-cyber-800/80 border border-slate-700/50 mb-4 shadow-inner">
        {renderIcon()}
      </div>
      <h3 className="text-lg font-medium text-slate-200 tracking-wide">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md mt-1 mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/50 transition duration-200"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
