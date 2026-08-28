import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  ListOrdered,
  AlertTriangle,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { simulatorService } from '../services/api';
import { IncidentDetail } from '../types';
import { RiskBreakdownCard } from '../components/RiskBreakdownCard';
import { MultiAgentFindingsCard } from '../components/MultiAgentFindingsCard';
import { AttackGraphVisualizer } from '../components/AttackGraphVisualizer';
import { ChronologicalTimeline } from '../components/ChronologicalTimeline';

export const InvestigationSimulatorPage: React.FC = () => {
  const navigate = useNavigate();
  const [accountNumber, setAccountNumber] = useState<string>('ACC-TEST-1001');
  const [customerName, setCustomerName] = useState<string>('Suresh Kumar');
  const [loading, setLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<IncidentDetail | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Guided Steps state
  const [steps, setSteps] = useState([
    {
      step_id: 1,
      title: 'Step 1: Create Monitored Account',
      step_type: 'CREATE_ACCOUNT',
      description: 'Registers ACC-TEST-1001 with initial balance ₹7,50,000.',
      enabled: true,
      payload: { account_type: 'SAVINGS', initial_balance: 750000.0, branch: 'Chennai Central' },
    },
    {
      step_id: 2,
      title: 'Step 2: Add Legitimate Normal Login',
      step_type: 'NORMAL_LOGIN',
      description: 'Login from standard mobile DEV-CH-01, IP 103.21.12.55 (Chennai).',
      enabled: true,
      payload: { ip_address: '103.21.12.55', device_ref: 'DEV-CH-01', location: 'Chennai', country: 'India' },
    },
    {
      step_id: 3,
      title: 'Step 3: Add Normal Transaction (Baseline Event)',
      step_type: 'NORMAL_TX',
      description: 'Routine utility bill payment of ₹4,500.',
      enabled: true,
      payload: { amount: 4500.0, beneficiary_ref: 'BEN-UTILITY-TNEB', transaction_type: 'BILL_PAY', is_new_beneficiary: false },
    },
    {
      step_id: 4,
      title: 'Step 4: Add Suspicious Login from Foreign Location',
      step_type: 'SUSPICIOUS_LOGIN',
      description: 'Authentication attempt from Moscow, IP 185.220.101.5.',
      enabled: true,
      payload: { ip_address: '185.220.101.5', device_ref: 'DEV-UNKNOWN-99', location: 'Moscow', indicator_type: 'TOR_EXIT_NODE' },
    },
    {
      step_id: 5,
      title: 'Step 5: Add Unrecognized Device',
      step_type: 'NEW_DEVICE',
      description: 'Novel hardware fingerprint DEV-UNKNOWN-99 (Linux x86_64).',
      enabled: true,
      payload: { device_id_ref: 'DEV-UNKNOWN-99', os: 'Linux / Unknown Browser', is_trusted: false },
    },
    {
      step_id: 6,
      title: 'Step 6: Add Preceding Password Reset Event',
      step_type: 'PASSWORD_CHANGE',
      description: 'SIEM Alert: Password changed via unfamiliar IP prior to transfer.',
      enabled: true,
      payload: { ip_address: '185.220.101.5', device_ref: 'DEV-UNKNOWN-99', description: 'Account password changed from unrecognized Russian IP address.' },
    },
    {
      step_id: 7,
      title: 'Step 7: Add New Beneficiary Registration',
      step_type: 'NEW_BENEFICIARY_TX',
      description: 'Immediate transfer setup to novel overseas beneficiary BEN-OFFSHORE-99.',
      enabled: true,
      payload: { amount: 15000.0, beneficiary_ref: 'BEN-OFFSHORE-99', is_new_beneficiary: true },
    },
    {
      step_id: 8,
      title: 'Step 8: Add High-Value Wire Transfer (₹4,50,000)',
      step_type: 'LARGE_TX',
      description: 'High financial exposure wire transfer of ₹4,50,000 to new beneficiary.',
      enabled: true,
      payload: { amount: 450000.0, beneficiary_ref: 'BEN-OFFSHORE-99', is_new_beneficiary: true, ip_address: '185.220.101.5', device_ref: 'DEV-UNKNOWN-99' },
    },
    {
      step_id: 9,
      title: 'Step 9: Add Threat Intel IOC Flag (TOR Relay)',
      step_type: 'THREAT_INDICATOR',
      description: 'FS-ISAC IOC: IP 185.220.101.5 flagged as malicious banking attack node.',
      enabled: true,
      payload: { indicator_value: '185.220.101.5', description: 'FS-ISAC Alert: Known TOR exit node linked to banking credential stuffing.' },
    },
  ]);

  const toggleStep = (id: number) => {
    setSteps((prev) => prev.map((s) => (s.step_id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const selectAllSteps = () => {
    setSteps((prev) => prev.map((s) => ({ ...s, enabled: true })));
  };

  const deselectAllSteps = () => {
    setSteps((prev) => prev.map((s) => ({ ...s, enabled: false })));
  };

  const loadPreset = (type: 'FULL' | 'TAKEOVER' | 'NORMAL') => {
    if (type === 'FULL') {
      setAccountNumber('ACC-TEST-1001');
      setCustomerName('Suresh Kumar');
      selectAllSteps();
    } else if (type === 'TAKEOVER') {
      setAccountNumber('ACC-TEST-2002');
      setCustomerName('Priya Raman');
      setSteps((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: [1, 4, 5, 6, 7, 8, 9].includes(s.step_id),
        }))
      );
    } else if (type === 'NORMAL') {
      setAccountNumber('ACC-TEST-3003');
      setCustomerName('Anand Swaminathan');
      setSteps((prev) =>
        prev.map((s) => ({
          ...s,
          enabled: [1, 2, 3].includes(s.step_id),
        }))
      );
    }
  };

  const handleRunSimulation = async () => {
    setLoading(true);
    setErrorMsg(null);
    setAnalysisResult(null);

    const activeSteps = steps.filter((s) => s.enabled);
    if (activeSteps.length === 0) {
      setErrorMsg('Please enable at least one scenario step.');
      setLoading(false);
      return;
    }

    try {
      const res = await simulatorService.executeScenario({
        account_number: accountNumber,
        customer_name: customerName,
        steps: activeSteps,
      });
      setAnalysisResult(res);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Simulation execution failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
              Investigation Simulator
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/40 glow-cyan">
              TEST WORKBENCH
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Build and execute controlled attack trajectories &bull; System analyzes ONLY entered information
          </p>
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-xl hover:bg-cyan-300 transition shadow-lg glow-cyan cursor-pointer"
        >
          <Zap className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Correlating Telemetry...' : 'ANALYZE INCIDENT'}
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Target Account Selector & Scenario Presets */}
      <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Target Account &amp; Test Scenario Configuration
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-400 mr-1">Quick Presets:</span>
            <button
              type="button"
              onClick={() => loadPreset('FULL')}
              className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-900 transition"
            >
              Full Attack (9 Steps)
            </button>
            <button
              type="button"
              onClick={() => loadPreset('TAKEOVER')}
              className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded bg-rose-950/80 text-rose-300 border border-rose-500/40 hover:bg-rose-900 transition"
            >
              Takeover + ATO
            </button>
            <button
              type="button"
              onClick={() => loadPreset('NORMAL')}
              className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900 transition"
            >
              Normal Baseline
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Target Account Number</label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Name / Reference</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Guided Scenario Sequence Steps */}
      <div className="glass-panel rounded-xl border border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Sequential Attack Scenario Builder (9 Steps)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400 mr-2">
              {steps.filter((s) => s.enabled).length} of {steps.length} Steps Active
            </span>
            <button
              type="button"
              onClick={selectAllSteps}
              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyber-850 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={deselectAllSteps}
              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyber-850 border border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {steps.map((step) => (
            <div
              key={step.step_id}
              onClick={() => toggleStep(step.step_id)}
              className={`p-3.5 rounded-lg border cursor-pointer transition select-none flex flex-col justify-between gap-2 ${
                step.enabled
                  ? 'bg-cyber-850 border-cyan-500/40 glow-cyan'
                  : 'bg-cyber-900/60 border-slate-800 opacity-50 hover:opacity-80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{step.title}</span>
                  <input
                    type="checkbox"
                    checked={step.enabled}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleStep(step.step_id);
                    }}
                    className="rounded bg-cyber-900 border-slate-700 text-cyan-400 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{step.description}</p>
              </div>
              <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider">
                {step.step_type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Live AI Analysis Results Section */}
      {analysisResult && (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="p-4 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-cyan-400" />
              <div>
                <h3 className="text-base font-bold text-slate-100">
                  AI Correlation Complete: Incident Generated ({analysisResult.incident_ref})
                </h3>
                <p className="text-xs text-slate-400">
                  Composite Risk: <span className="font-bold text-rose-400">{analysisResult.risk_score}/100</span> &bull; Severity: <span className="font-bold text-rose-400">{analysisResult.severity}</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/incidents/${analysisResult.id}`)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-cyan-300 bg-cyan-900/50 border border-cyan-500/40 rounded-lg hover:bg-cyan-800 transition"
            >
              Open Full Incident Workspace &rarr;
            </button>
          </div>

          {/* Explainable Risk Factors */}
          <RiskBreakdownCard breakdown={analysisResult.risk_breakdown} />

          {/* 6 Multi-Agent Findings */}
          <MultiAgentFindingsCard findings={analysisResult.agent_results} />

          {/* Attack Graph & Chronological Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AttackGraphVisualizer graph={analysisResult.graph} />
            <ChronologicalTimeline events={analysisResult.timeline} />
          </div>
        </div>
      )}
    </div>
  );
};
