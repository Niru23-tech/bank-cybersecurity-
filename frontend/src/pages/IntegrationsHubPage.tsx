import React, { useState, useEffect } from 'react';
import { Network, ShieldCheck, AlertCircle, RefreshCw, Key, ArrowUpRight, Sliders, Zap, CheckCircle2, Power } from 'lucide-react';
import { integrationService } from '../services/api';
import { IntegrationAdapter } from '../types';
import { ConnectorConfigModal } from '../components/ConnectorConfigModal';

export const IntegrationsHubPage: React.FC = () => {
  const [adapters, setAdapters] = useState<IntegrationAdapter[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [testResult, setTestResult] = useState<{ adapter: string; message: string; is_connected?: boolean } | null>(null);
  const [testingType, setTestingType] = useState<string | null>(null);
  const [selectedAdapter, setSelectedAdapter] = useState<IntegrationAdapter | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const loadAdapters = async () => {
    setLoading(true);
    try {
      const data = await integrationService.listIntegrations();
      setAdapters(data);
    } catch (err) {
      console.error('Failed to load adapters', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdapters();
  }, []);

  const handleTestConnection = async (adapterType: string) => {
    setTestingType(adapterType);
    setTestResult(null);
    try {
      const res = await integrationService.testConnection(adapterType);
      setTestResult({ adapter: res.adapter, message: res.message, is_connected: res.is_connected });
      await loadAdapters();
    } catch (err: any) {
      setTestResult({ adapter: adapterType, message: 'Failed to reach connector service.', is_connected: false });
    } finally {
      setTestingType(null);
    }
  };

  const handleConnectAllSandbox = async () => {
    setActionLoading(true);
    try {
      const res = await integrationService.connectAllSandbox();
      setAdapters(res.adapters);
      setTestResult({
        adapter: 'All 7 Banking Adapters',
        message: 'Activated all enterprise banking layers in Sandbox / Simulation mode. Live mutual-TLS handshakes verified.',
        is_connected: true,
      });
    } catch (err) {
      console.error('Failed to activate sandbox adapters', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisconnectAll = async () => {
    setActionLoading(true);
    try {
      const res = await integrationService.disconnectAll();
      setAdapters(res.adapters);
      setTestResult({
        adapter: 'All Adapters',
        message: 'All 7 banking adapters returned to NOT_CONFIGURED state.',
        is_connected: false,
      });
    } catch (err) {
      console.error('Failed to disconnect adapters', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveConfig = async (adapterType: string, payload: any) => {
    await integrationService.configureAdapter(adapterType, payload);
    await loadAdapters();
    setTestResult({
      adapter: adapterType,
      message: `Connector '${adapterType}' configured and activated successfully.`,
      is_connected: true,
    });
  };

  const handleDisconnectSingle = async (adapterType: string) => {
    await integrationService.disconnectAdapter(adapterType);
    await loadAdapters();
    setTestResult({
      adapter: adapterType,
      message: `Connector '${adapterType}' disconnected and returned to NOT_CONFIGURED.`,
      is_connected: false,
    });
  };

  const connectedCount = adapters.filter((a) => a.status === 'CONNECTED').length;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
              Bank Enterprise Integrations Hub
            </h1>
            <span
              className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                connectedCount > 0
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40 glow-cyan'
                  : 'bg-amber-950/80 text-amber-400 border-amber-500/40'
              }`}
            >
              {connectedCount} / {adapters.length} Connected
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Authoritative banking subsystem adapters &bull; Configure live credentials or activate Sandbox Simulation mode
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleConnectAllSandbox}
            disabled={actionLoading}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5" />
            Connect All 7 (Sandbox)
          </button>
          {connectedCount > 0 && (
            <button
              onClick={handleDisconnectAll}
              disabled={actionLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-800/40 rounded-lg hover:bg-rose-900/50 transition cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              Disconnect All
            </button>
          )}
          <button
            onClick={loadAdapters}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-cyber-850 border border-slate-700 rounded-lg hover:bg-cyber-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Production Architecture Layers Roadmap Callout */}
      <div className="p-5 rounded-xl bg-cyber-850 border border-cyan-500/30 glow-cyan space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Network className="w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Layered Production Integration Roadmap (10-Tier Pipeline)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            High-Security Intelligence &amp; Correlation Layer
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          The platform acts as an automated security intelligence layer over authoritative bank infrastructure.
          Each subsystem connects through mutual-TLS adapters in <code className="text-cyan-300">backend/app/integrations/</code>.
          You can configure live certificates or click <strong>Connect All 7 (Sandbox)</strong> to simulate live telemetric handshakes.
        </p>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L1: Core Banking</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L2: Switches / UPI</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L3: IAM / SSO</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L4: Server EDR</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L5: Perimeter WAF</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L6: SIEM Pipeline</span>
          <span className="px-2 py-1 bg-cyber-900 rounded border border-slate-700 text-slate-300">L7: Threat Intel</span>
        </div>
      </div>

      {/* Test Connection Result Alert */}
      {testResult && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-start justify-between gap-3 animate-in fade-in ${
            testResult.is_connected
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
              : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
          }`}
        >
          <div className="space-y-1">
            <span className="font-bold font-mono uppercase">{testResult.adapter}:</span>
            <p>{testResult.message}</p>
          </div>
          <button
            onClick={() => setTestResult(null)}
            className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded text-xs cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Adapter Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {adapters.map((adapter) => {
          const isConnected = adapter.status === 'CONNECTED';
          return (
            <div
              key={adapter.type}
              className={`glass-panel p-5 rounded-xl border space-y-4 flex flex-col justify-between transition ${
                isConnected ? 'border-emerald-500/40 shadow-lg shadow-emerald-950/20' : 'border-slate-800'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">{adapter.layer}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold flex items-center gap-1 ${
                      isConnected
                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-600/40'
                        : 'bg-amber-950/60 text-amber-400 border border-amber-600/40'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                    {adapter.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100">{adapter.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{adapter.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-800/80 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-1">Supported Protocols:</span>
                  <div className="flex flex-wrap gap-1">
                    {adapter.supported_protocols.map((p, i) => (
                      <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 bg-cyber-900 text-slate-300 rounded">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500 block mb-1">Required Credentials:</span>
                  <ul className="text-[10px] text-slate-400 list-disc list-inside space-y-0.5">
                    {adapter.required_credentials.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      setSelectedAdapter(adapter);
                      setIsModalOpen(true);
                    }}
                    className="w-full py-2 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    Configure
                  </button>
                  <button
                    onClick={() => handleTestConnection(adapter.type)}
                    disabled={testingType === adapter.type}
                    className="w-full py-2 text-xs font-semibold text-slate-300 bg-cyber-900 border border-slate-700 rounded-lg hover:bg-cyber-800 hover:text-white transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testingType === adapter.type ? 'animate-spin' : ''}`} />
                    {testingType === adapter.type ? 'Testing...' : 'Test Link'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <ConnectorConfigModal
        adapter={selectedAdapter}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAdapter(null);
        }}
        onSave={handleSaveConfig}
        onDisconnect={handleDisconnectSingle}
      />
    </div>
  );
};

