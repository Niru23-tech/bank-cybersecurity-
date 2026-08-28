import React, { useState } from 'react';
import { Bot, Shield, AlertOctagon, Cpu, UserCheck, CheckCircle2, FileText } from 'lucide-react';
import { AgentFinding } from '../types';
import { SeverityBadge } from './Badges';

interface MultiAgentFindingsCardProps {
  findings: AgentFinding[];
}

export const MultiAgentFindingsCard: React.FC<MultiAgentFindingsCardProps> = ({ findings }) => {
  const [activeTab, setActiveTab] = useState<number>(0);

  if (!findings || findings.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-xl text-center text-slate-400 text-sm">
        No multi-agent findings available.
      </div>
    );
  }

  const getAgentIcon = (name: string) => {
    switch (name) {
      case 'Threat Analyst':
        return <Shield className="w-4 h-4 text-cyan-400" />;
      case 'Fraud Analyst':
        return <AlertOctagon className="w-4 h-4 text-rose-400" />;
      case 'Behaviour Analyst':
        return <UserCheck className="w-4 h-4 text-amber-400" />;
      case 'Digital Forensics Agent':
        return <Cpu className="w-4 h-4 text-indigo-400" />;
      case 'Response Agent':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'Executive Report Agent':
        return <FileText className="w-4 h-4 text-purple-400" />;
      default:
        return <Bot className="w-4 h-4 text-slate-400" />;
    }
  };

  const currentAgent = findings[activeTab] || findings[0];

  return (
    <div className="glass-panel rounded-xl border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 bg-cyber-850 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-100">Multi-Agent Intelligence Analysis</h3>
        </div>
        <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-500/30">
          6 Autonomous Logical Agents
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-cyber-900/60 overflow-x-auto">
        {findings.map((ag, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(idx)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap transition border-b-2 ${
              activeTab === idx
                ? 'border-cyan-400 text-cyan-300 bg-cyber-800/80 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-cyber-800/40'
            }`}
          >
            {getAgentIcon(ag.agent_name)}
            <span>{ag.agent_name}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-800 text-slate-300 rounded ml-1">
              {ag.score}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-100">{currentAgent.agent_name}</span>
              <SeverityBadge severity={currentAgent.status === 'INSUFFICIENT_DATA' ? 'LOW' : currentAgent.score >= 60 ? 'HIGH' : 'MEDIUM'} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{currentAgent.summary}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Agent Threat Rating</span>
            <span className="text-xl font-mono font-black text-cyan-400">{currentAgent.score} / 100</span>
          </div>
        </div>

        {/* Key Findings */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Key Findings & Evidence</h4>
          <ul className="space-y-2">
            {currentAgent.key_findings.map((kf, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-2 bg-cyber-850/50 p-2.5 rounded border border-slate-800/60">
                <span className="text-cyan-400 font-mono mt-0.5">&bull;</span>
                <span className="leading-relaxed">{kf}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        {currentAgent.recommendations && currentAgent.recommendations.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">Agent Proposed Recommendations</h4>
            <ul className="space-y-2">
              {currentAgent.recommendations.map((rec, i) => (
                <li key={i} className="text-xs text-emerald-300 flex items-start gap-2 bg-emerald-950/20 p-2.5 rounded border border-emerald-900/40">
                  <span className="text-emerald-400 font-mono mt-0.5">&rarr;</span>
                  <span className="leading-relaxed">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Synthesis Markdown if Executive Agent */}
        {currentAgent.agent_name === 'Executive Report Agent' && currentAgent.metadata?.synthesis_markdown && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-400 mb-2">Full Incident Dossier Export</h4>
            <pre className="text-xs font-mono p-4 rounded-lg bg-cyber-900 border border-slate-800 text-slate-300 overflow-x-auto whitespace-pre-wrap max-h-96">
              {currentAgent.metadata.synthesis_markdown}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
