import React, { useState } from 'react';
import { Network, User, Smartphone, Globe, Server, DollarSign, ShieldAlert, Cpu } from 'lucide-react';
import { AttackGraph, GraphNode } from '../types';

interface AttackGraphVisualizerProps {
  graph: AttackGraph;
}

export const AttackGraphVisualizer: React.FC<AttackGraphVisualizerProps> = ({ graph }) => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  if (!graph || graph.nodes.length === 0) {
    return (
      <div className="glass-panel p-8 rounded-xl border border-slate-800 text-center">
        <Network className="w-10 h-10 text-slate-600 mx-auto mb-2" />
        <h4 className="text-sm font-semibold text-slate-300">No Entity Correlations Found</h4>
        <p className="text-xs text-slate-500 mt-1">Attack correlation graph renders only verified database relationships.</p>
      </div>
    );
  }

  // Calculate layout coordinates in circular or multi-column arrangement
  const width = 800;
  const height = 440;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(centerX, centerY) - 80;

  const nodePositions: Record<string, { x: number; y: number }> = {};
  const totalNodes = graph.nodes.length;

  graph.nodes.forEach((node, idx) => {
    const angle = (idx / totalNodes) * 2 * Math.PI - Math.PI / 2;
    // Central node if Account or Incident, else circular layout
    if (node.type === 'ACCOUNT' && totalNodes > 3) {
      nodePositions[node.id] = { x: centerX, y: centerY };
    } else {
      nodePositions[node.id] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    }
  });

  const getNodeColor = (type: string, risk: string) => {
    if (risk === 'CRITICAL' || risk === 'HIGH') return '#F43F5E';
    switch (type) {
      case 'ACCOUNT':
        return '#06B6D4';
      case 'USER':
        return '#3B82F6';
      case 'DEVICE':
        return '#8B5CF6';
      case 'IP':
        return '#F59E0B';
      case 'TRANSACTION':
        return '#10B981';
      case 'SECURITY_EVENT':
        return '#EF4444';
      case 'THREAT_INDICATOR':
        return '#E11D48';
      case 'SERVER':
        return '#6366F1';
      default:
        return '#64748B';
    }
  };

  return (
    <div className="glass-panel rounded-xl border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 bg-cyber-850 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-100">Dynamic Entity Correlation Graph</h3>
        </div>
        <span className="text-xs font-mono text-slate-400">
          {graph.nodes.length} Nodes &bull; {graph.edges.length} Verified Links
        </span>
      </div>

      <div className="relative bg-cyber-950/80 p-4 flex flex-col items-center justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-h-[480px] select-none">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="24"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
            </marker>
          </defs>

          {/* Render Edges */}
          {graph.edges.map((edge, idx) => {
            const start = nodePositions[edge.source];
            const end = nodePositions[edge.target];
            if (!start || !end) return null;

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            return (
              <g key={idx}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#334155"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                  markerEnd="url(#arrow)"
                />
                <text
                  x={midX}
                  y={midY - 4}
                  fill="#94A3B8"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="middle"
                  className="bg-cyber-900"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Render Nodes */}
          {graph.nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;
            const color = getNodeColor(node.type, node.risk_level);
            const isSelected = selectedNode?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="cursor-pointer transition-transform hover:scale-110"
                onClick={() => setSelectedNode(node)}
              >
                {/* Glow ring if high risk or selected */}
                {(isSelected || node.risk_level === 'CRITICAL' || node.risk_level === 'HIGH') && (
                  <circle r="22" fill={color} opacity="0.2" className="animate-pulse" />
                )}
                <circle
                  r="16"
                  fill="#0F172A"
                  stroke={color}
                  strokeWidth={isSelected ? '3' : '2'}
                  filter="drop-shadow(0 0 4px rgba(0,0,0,0.5))"
                />
                <circle r="4" fill={color} />
                <text
                  y="28"
                  fill="#E2E8F0"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="sans-serif"
                  textAnchor="middle"
                >
                  {node.label.length > 20 ? `${node.label.substring(0, 18)}...` : node.label}
                </text>
                <text
                  y="38"
                  fill="#64748B"
                  fontSize="8"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {node.type}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Details Drawer */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 p-4 rounded-xl bg-cyber-850/95 border border-cyan-500/40 shadow-2xl backdrop-blur-md max-w-xs text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
              <span className="font-bold text-cyan-300 uppercase">{selectedNode.type} Details</span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white text-xs px-1"
              >
                &times;
              </button>
            </div>
            <div>
              <p className="font-semibold text-slate-100">{selectedNode.label}</p>
              <p className="text-slate-400 font-mono">ID: {selectedNode.id}</p>
              <p className="text-slate-400">Risk Tier: <span className="font-semibold text-rose-400">{selectedNode.risk_level}</span></p>
            </div>
            {selectedNode.properties && Object.keys(selectedNode.properties).length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                {Object.entries(selectedNode.properties).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-[11px]">
                    <span className="text-slate-400 capitalize">{k}:</span>
                    <span className="text-slate-200 font-mono">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
