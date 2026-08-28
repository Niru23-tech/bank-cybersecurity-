import React from 'react';
import { Clock, ShieldAlert, Key, DollarSign, Cpu, ArrowRight } from 'lucide-react';
import { TimelineEvent } from '../types';
import { SeverityBadge } from './Badges';

interface ChronologicalTimelineProps {
  events: TimelineEvent[];
}

export const ChronologicalTimeline: React.FC<ChronologicalTimelineProps> = ({ events }) => {
  if (!events || events.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-xl text-center text-slate-400 text-sm">
        No chronological timeline events recorded.
      </div>
    );
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'TRANSACTION':
        return <DollarSign className="w-3.5 h-3.5 text-emerald-400" />;
      case 'LOGIN_EVENT':
        return <Key className="w-3.5 h-3.5 text-cyan-400" />;
      case 'SECURITY_EVENT':
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Cpu className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="glass-panel rounded-xl border border-slate-800 p-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-100">Chronological Attack Trajectory</h3>
        </div>
        <span className="text-xs font-mono text-slate-400">{events.length} Time-Ordered Events</span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {events.map((event, idx) => (
          <div key={idx} className="relative group">
            {/* Timeline Dot */}
            <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-cyber-900 border-2 border-slate-700 flex items-center justify-center group-hover:border-cyan-400 transition shadow">
              {getEventIcon(event.entity_type)}
            </div>

            {/* Event Card */}
            <div className="p-4 rounded-lg bg-cyber-850 border border-slate-800 hover:border-slate-700 transition space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-200">{event.event_name}</span>
                  <SeverityBadge severity={event.severity} size="sm" />
                </div>
                <span className="text-[11px] font-mono text-cyan-400/90">
                  {new Date(event.timestamp).toLocaleString()}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{event.description}</p>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-800/60 font-mono">
                <span className="flex items-center gap-1">
                  Source: <span className="text-slate-300 uppercase">{event.source}</span>
                </span>
                {event.raw_ref && (
                  <span className="text-slate-400">Ref: {event.raw_ref}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
