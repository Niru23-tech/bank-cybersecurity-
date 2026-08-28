import React, { useState } from 'react';
import { Network, ShieldCheck, X, Zap, Server, Lock, Globe, CheckCircle2, AlertTriangle, Key } from 'lucide-react';
import { IntegrationAdapter } from '../types';

interface ConnectorConfigModalProps {
  adapter: IntegrationAdapter | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (adapterType: string, payload: any) => Promise<void>;
  onDisconnect: (adapterType: string) => Promise<void>;
}

export const ConnectorConfigModal: React.FC<ConnectorConfigModalProps> = ({
  adapter,
  isOpen,
  onClose,
  onSave,
  onDisconnect,
}) => {
  if (!isOpen || !adapter) return null;

  const [endpointUrl, setEndpointUrl] = useState(`https://${adapter.type.toLowerCase().replace('_', '-')}-gateway.bank.internal:8443/v1`);
  const [authType, setAuthType] = useState('MUTUAL_TLS');
  const [credentialSecret, setCredentialSecret] = useState('VAULT_SEC_TOKEN_PROD_MTLS_77492');
  const [enableSimulation, setEnableSimulation] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleAutoFillSample = () => {
    setEndpointUrl(`https://sandbox-${adapter.type.toLowerCase().replace('_', '-')}.internal.bank:8443/api/v2`);
    setAuthType('MUTUAL_TLS');
    setCredentialSecret(`SAMPLE_CERT_${adapter.type}_VAULT_KEY_9923`);
    setEnableSimulation(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(adapter.type, {
        endpoint_url: endpointUrl,
        auth_type: authType,
        api_key_or_secret: credentialSecret,
        enable_simulation_stream: enableSimulation,
      });
      onClose();
    } catch (err) {
      console.error('Failed to configure connector', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnectClick = async () => {
    setSaving(true);
    try {
      await onDisconnect(adapter.type);
      onClose();
    } catch (err) {
      console.error('Failed to disconnect connector', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-cyber-900 border border-cyan-500/40 rounded-2xl w-full max-w-xl shadow-2xl glow-cyan overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-cyber-850">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">{adapter.layer}</span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                  adapter.status === 'CONNECTED'
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-600/40'
                    : 'bg-amber-950/80 text-amber-400 border border-amber-600/40'
                }`}
              >
                {adapter.status}
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-100 uppercase tracking-wide flex items-center gap-2">
              <Network className="w-5 h-5 text-cyan-400" />
              Configure {adapter.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-cyber-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          <div className="flex items-center justify-between text-xs pb-1">
            <span className="text-slate-400 font-mono">Adapter Target: <span className="text-slate-200 font-bold">{adapter.type}</span></span>
            <button
              type="button"
              onClick={handleAutoFillSample}
              className="text-cyan-400 hover:text-cyan-300 font-semibold font-mono text-[11px] underline flex items-center gap-1 cursor-pointer"
            >
              <Zap className="w-3 h-3" /> Auto-Fill Sample Credentials
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Target Endpoint / Gateway URL</label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="https://cbs-finacle.bank.internal:8443/api/v1"
                className="w-full text-xs pl-9 pr-3 py-2 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Authentication Mode</label>
              <select
                value={authType}
                onChange={(e) => setAuthType(e.target.value)}
                className="w-full text-xs p-2 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="MUTUAL_TLS">Mutual TLS (Client Certificate)</option>
                <option value="BEARER_TOKEN">OAuth 2.0 / API Bearer Token</option>
                <option value="KAFKA_BUS">Kafka SASL_SSL Bus</option>
                <option value="LDAPS_BIND">LDAPS Service Binding</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Security Vault Secret / Cert</label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={credentialSecret}
                  onChange={(e) => setCredentialSecret(e.target.value)}
                  placeholder="VAULT_KEY_OR_CLIENT_SECRET"
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Protocols & Credentials Guide */}
          <div className="p-3.5 rounded-xl bg-cyber-850 border border-slate-800 space-y-2 text-xs">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Adapter Specification:</span>
            <div className="flex flex-wrap gap-1.5">
              {adapter.supported_protocols.map((p, i) => (
                <span key={i} className="text-[10px] font-mono px-2 py-0.5 bg-cyber-900 text-slate-300 rounded border border-slate-700">
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            {adapter.status === 'CONNECTED' ? (
              <button
                type="button"
                onClick={handleDisconnectClick}
                disabled={saving}
                className="px-3.5 py-2 text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-800/50 rounded-lg hover:bg-rose-900/50 transition cursor-pointer"
              >
                Disconnect Adapter
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {saving ? 'Activating Link...' : 'Save & Connect Adapter'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
