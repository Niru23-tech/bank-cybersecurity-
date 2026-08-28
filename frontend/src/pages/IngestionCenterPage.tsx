import React, { useState } from 'react';
import {
  FilePlus,
  Users,
  Smartphone,
  Globe,
  Server,
  Key,
  DollarSign,
  ShieldAlert,
  Radio,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Send,
} from 'lucide-react';
import { ingestionService } from '../services/api';

export const IngestionCenterPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('account');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Form states
  const initialAccountForm = {
    account_number: '',
    customer_ref: '',
    account_type: 'SAVINGS',
    status: 'ACTIVE',
    branch: 'Chennai Central',
    risk_classification: 'LOW',
    balance: 500000,
    currency: 'INR',
  };

  const initialUserForm = {
    user_id_ref: '',
    employee_ref: '',
    role: 'CUSTOMER',
    department: 'Retail Banking',
    status: 'ACTIVE',
  };

  const initialDeviceForm = {
    device_id_ref: '',
    account_number: '',
    customer_ref: '',
    device_type: 'DESKTOP',
    os: 'Windows 11',
    browser: 'Chrome 122',
    is_trusted: true,
  };

  const initialIpForm = {
    ip_address: '',
    account_number: '',
    country: 'India',
    city: 'Chennai',
    isp: 'ACT Fibernet',
    reputation_score: 0,
    indicator_type: 'CLEAN',
  };

  const initialServerForm = {
    server_id_ref: '',
    server_name: '',
    environment: 'PRODUCTION',
    ip_address: '',
    os: 'RHEL 9.2',
    department: 'Core Banking',
    criticality: 'HIGH',
    monitoring_status: 'ACTIVE',
  };

  const initialLoginForm = {
    account_number: '',
    user_ref: '',
    ip_address: '',
    device_ref: '',
    location: 'Chennai',
    auth_result: 'SUCCESS',
    failure_reason: '',
  };

  const initialTxForm = {
    account_number: '',
    amount: 10000,
    currency: 'INR',
    transaction_type: 'TRANSFER',
    beneficiary_ref: '',
    is_new_beneficiary: false,
    source_channel: 'INTERNET_BANKING',
    device_ref: '',
    ip_address: '',
    location: 'Chennai',
  };

  const initialSecEventForm = {
    event_type: 'PASSWORD_CHANGE',
    severity: 'MEDIUM',
    source_system: 'SIEM',
    account_number: '',
    ip_address: '',
    device_ref: '',
    server_ref: '',
    description: '',
  };

  const initialThreatForm = {
    indicator_type: 'IP',
    indicator_value: '',
    source: 'INTERNAL_INTEL',
    reputation: 'SUSPICIOUS',
    severity: 'HIGH',
    description: '',
  };

  const [accountForm, setAccountForm] = useState(initialAccountForm);
  const [userForm, setUserForm] = useState(initialUserForm);
  const [deviceForm, setDeviceForm] = useState(initialDeviceForm);
  const [ipForm, setIpForm] = useState(initialIpForm);
  const [serverForm, setServerForm] = useState(initialServerForm);
  const [loginForm, setLoginForm] = useState(initialLoginForm);
  const [txForm, setTxForm] = useState(initialTxForm);
  const [secEventForm, setSecEventForm] = useState(initialSecEventForm);
  const [threatForm, setThreatForm] = useState(initialThreatForm);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setSuccessMsg(null);
  };

  // Sample pre-fillers
  const fillSampleAccount = () => {
    const randomId = Math.floor(1000 + Math.random() * 9000);
    setAccountForm({
      account_number: `ACC-TEST-${randomId}`,
      customer_ref: `CUST-USER-${randomId}`,
      account_type: 'SAVINGS',
      status: 'ACTIVE',
      branch: 'Mumbai Nariman Point',
      risk_classification: 'LOW',
      balance: 750000,
      currency: 'INR',
    });
  };

  const fillSampleUser = () => {
    setUserForm({
      user_id_ref: 'CUST-USER-1001',
      employee_ref: 'EMP-SEC-882',
      role: 'CUSTOMER',
      department: 'Retail Wealth Banking',
      status: 'ACTIVE',
    });
  };

  const fillSampleDevice = () => {
    setDeviceForm({
      device_id_ref: 'DEV-IPHONE-15',
      account_number: 'ACC-TEST-1001',
      customer_ref: 'CUST-USER-1001',
      device_type: 'MOBILE',
      os: 'iOS 17.5',
      browser: 'Mobile Safari',
      is_trusted: true,
    });
  };

  const fillSampleIp = () => {
    setIpForm({
      ip_address: '185.220.101.5',
      account_number: 'ACC-TEST-1001',
      country: 'Russia',
      city: 'Moscow',
      isp: 'Tor Exit Node Operator',
      reputation_score: 95,
      indicator_type: 'TOR_EXIT_NODE',
    });
  };

  const fillSampleServer = () => {
    setServerForm({
      server_id_ref: 'SRV-PAY-SWITCH-02',
      server_name: 'Payment Settlement Core Node',
      environment: 'PRODUCTION',
      ip_address: '10.200.4.15',
      os: 'Red Hat Enterprise Linux 9.4',
      department: 'Payment Gateways',
      criticality: 'CRITICAL',
      monitoring_status: 'ACTIVE',
    });
  };

  const fillSampleLogin = () => {
    setLoginForm({
      account_number: 'ACC-TEST-1001',
      user_ref: 'CUST-USER-1001',
      ip_address: '185.220.101.5',
      device_ref: 'DEV-UNKNOWN-99',
      location: 'Moscow',
      auth_result: 'SUCCESS',
      failure_reason: '',
    });
  };

  const fillSampleTx = () => {
    setTxForm({
      account_number: 'ACC-TEST-1001',
      amount: 450000,
      currency: 'INR',
      transaction_type: 'TRANSFER',
      beneficiary_ref: 'BEN-OFFSHORE-99',
      is_new_beneficiary: true,
      source_channel: 'INTERNET_BANKING',
      device_ref: 'DEV-UNKNOWN-99',
      ip_address: '185.220.101.5',
      location: 'Moscow',
    });
  };

  const fillSampleSecEvent = () => {
    setSecEventForm({
      event_type: 'PASSWORD_CHANGE',
      severity: 'HIGH',
      source_system: 'SIEM-CORRELATOR',
      account_number: 'ACC-TEST-1001',
      ip_address: '185.220.101.5',
      device_ref: 'DEV-UNKNOWN-99',
      server_ref: 'SRV-AUTH-01',
      description: 'Account credentials modified from foreign IP address prior to wire transfer dispatch.',
    });
  };

  const fillSampleThreat = () => {
    setThreatForm({
      indicator_type: 'IP',
      indicator_value: '185.220.101.5',
      source: 'FS-ISAC',
      reputation: 'MALICIOUS',
      severity: 'CRITICAL',
      description: 'FS-ISAC Alert #2026-88: Active malicious TOR proxy used in coordinated banking account takeovers.',
    });
  };

  // Submit handlers
  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createAccount(accountForm);
      showSuccess(`Account ${accountForm.account_number} successfully registered in monitoring system.`);
      setAccountForm(initialAccountForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest account.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createUserProfile(userForm);
      showSuccess(`User Profile ${userForm.user_id_ref} registered.`);
      setUserForm(initialUserForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest user profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeviceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createDevice(deviceForm);
      showSuccess(`Device ${deviceForm.device_id_ref} registered.`);
      setDeviceForm(initialDeviceForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest device.');
    } finally {
      setLoading(false);
    }
  };

  const handleIpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createIPAddress(ipForm);
      showSuccess(`IP ${ipForm.ip_address} recorded.`);
      setIpForm(initialIpForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest IP address.');
    } finally {
      setLoading(false);
    }
  };

  const handleServerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createServer(serverForm);
      showSuccess(`Server ${serverForm.server_id_ref} (${serverForm.server_name}) registered.`);
      setServerForm(initialServerForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createLoginEvent(loginForm);
      showSuccess(`Login event recorded for account ${loginForm.account_number || 'N/A'}.`);
      setLoginForm(initialLoginForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest login event.');
    } finally {
      setLoading(false);
    }
  };

  const handleTxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createTransaction(txForm);
      showSuccess(`Transaction of ${txForm.currency} ${txForm.amount.toLocaleString()} ingested.`);
      setTxForm(initialTxForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest transaction.');
    } finally {
      setLoading(false);
    }
  };

  const handleSecEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createSecurityEvent(secEventForm);
      showSuccess(`Security alert '${secEventForm.event_type}' ingested.`);
      setSecEventForm(initialSecEventForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest security event.');
    } finally {
      setLoading(false);
    }
  };

  const handleThreatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ingestionService.createThreatIndicator(threatForm);
      showSuccess(`Threat IOC ${threatForm.indicator_value} recorded.`);
      setThreatForm(initialThreatForm);
    } catch (err: any) {
      showError(err.response?.data?.detail || 'Failed to ingest threat indicator.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: FilePlus },
    { id: 'user', label: 'User / Profile', icon: Users },
    { id: 'device', label: 'Device', icon: Smartphone },
    { id: 'ip', label: 'IP / Indicator', icon: Globe },
    { id: 'server', label: 'Server', icon: Server },
    { id: 'login', label: 'Login Event', icon: Key },
    { id: 'transaction', label: 'Transaction', icon: DollarSign },
    { id: 'sec_event', label: 'Security Event', icon: ShieldAlert },
    { id: 'threat', label: 'Threat IOC', icon: Radio },
  ];

  return (
    <div className="p-8 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          Manual Security Data Ingestion Center
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Authorized data entry interface for development and testing &bull; Ingested records develop the baseline
        </p>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-cyber-850 rounded-t-xl overflow-x-auto p-1 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 glow-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-cyber-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Container */}
      <div className="glass-panel p-6 rounded-b-xl border border-slate-800">
        {/* 1. Account Form */}
        {activeTab === 'account' && (
          <form onSubmit={handleAccountSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register Monitored Bank Account
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleAccount}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setAccountForm(initialAccountForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account ID / Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ACC-1001"
                  value={accountForm.account_number}
                  onChange={(e) => setAccountForm({ ...accountForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Reference</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., CUST-SRK-01"
                  value={accountForm.customer_ref}
                  onChange={(e) => setAccountForm({ ...accountForm, customer_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account Type</label>
                <select
                  value={accountForm.account_type}
                  onChange={(e) => setAccountForm({ ...accountForm, account_type: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="SAVINGS">Savings Account</option>
                  <option value="CURRENT">Current Account</option>
                  <option value="WEALTH">Wealth Management</option>
                  <option value="CORPORATE">Corporate Account</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Balance (INR)</label>
                <input
                  type="number"
                  required
                  value={accountForm.balance}
                  onChange={(e) => setAccountForm({ ...accountForm, balance: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Branch Reference</label>
                <input
                  type="text"
                  value={accountForm.branch}
                  onChange={(e) => setAccountForm({ ...accountForm, branch: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Classification</label>
                <select
                  value={accountForm.risk_classification}
                  onChange={(e) => setAccountForm({ ...accountForm, risk_classification: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="LOW">Low Risk</option>
                  <option value="MEDIUM">Medium Risk</option>
                  <option value="HIGH">High Risk Tier</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Account...' : 'Register Account'}
              </button>
            </div>
          </form>
        )}

        {/* 2. User Profile Form */}
        {activeTab === 'user' && (
          <form onSubmit={handleUserSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register User / Employee Entity
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleUser}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setUserForm(initialUserForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">User ID Reference</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., CUST-SRK-01 or USR-EMP-404"
                  value={userForm.user_id_ref}
                  onChange={(e) => setUserForm({ ...userForm, user_id_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Employee Reference (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., EMP-789"
                  value={userForm.employee_ref}
                  onChange={(e) => setUserForm({ ...userForm, employee_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., RETAIL_CUSTOMER, TREASURY_MANAGER, SOC_ANALYST"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  value={userForm.department}
                  onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting User...' : 'Register User'}
              </button>
            </div>
          </form>
        )}

        {/* 3. Device Form */}
        {activeTab === 'device' && (
          <form onSubmit={handleDeviceSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register Device Telemetry
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleDevice}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceForm(initialDeviceForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Device ID Reference</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., DEV-001 or MAC-78-2B-CB"
                  value={deviceForm.device_id_ref}
                  onChange={(e) => setDeviceForm({ ...deviceForm, device_id_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Associated Account Number</label>
                <input
                  type="text"
                  placeholder="e.g., ACC-1001"
                  value={deviceForm.account_number}
                  onChange={(e) => setDeviceForm({ ...deviceForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Device Type</label>
                <select
                  value={deviceForm.device_type}
                  onChange={(e) => setDeviceForm({ ...deviceForm, device_type: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="MOBILE">Mobile Phone</option>
                  <option value="DESKTOP">Desktop Workstation</option>
                  <option value="TABLET">Tablet</option>
                  <option value="ATM">ATM Terminal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Operating System</label>
                <input
                  type="text"
                  placeholder="e.g., iOS 17.4 or Windows 11"
                  value={deviceForm.os}
                  onChange={(e) => setDeviceForm({ ...deviceForm, os: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Device...' : 'Register Device'}
              </button>
            </div>
          </form>
        )}

        {/* 4. IP Form */}
        {activeTab === 'ip' && (
          <form onSubmit={handleIpSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register IP Address & Classifier
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleIp}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setIpForm(initialIpForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">IP Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 185.220.101.5 or 192.168.1.100"
                  value={ipForm.ip_address}
                  onChange={(e) => setIpForm({ ...ipForm, ip_address: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Associated Account (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., ACC-1001"
                  value={ipForm.account_number}
                  onChange={(e) => setIpForm({ ...ipForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Indicator Classification</label>
                <select
                  value={ipForm.indicator_type}
                  onChange={(e) => setIpForm({ ...ipForm, indicator_type: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="CLEAN">CLEAN (Standard Residential)</option>
                  <option value="VPN">VPN Anonymizer</option>
                  <option value="PROXY">Web Proxy</option>
                  <option value="TOR_EXIT_NODE">TOR Exit Node</option>
                  <option value="MALICIOUS">MALICIOUS Host</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Location / City</label>
                <input
                  type="text"
                  value={ipForm.city}
                  onChange={(e) => setIpForm({ ...ipForm, city: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting IP...' : 'Register IP Indicator'}
              </button>
            </div>
          </form>
        )}

        {/* 5. Server Form */}
        {activeTab === 'server' && (
          <form onSubmit={handleServerSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register Infrastructure Server
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleServer}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setServerForm(initialServerForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Server Reference ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., SRV-CORE-01"
                  value={serverForm.server_id_ref}
                  onChange={(e) => setServerForm({ ...serverForm, server_id_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Server Hostname / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Finacle Database Master 01"
                  value={serverForm.server_name}
                  onChange={(e) => setServerForm({ ...serverForm, server_name: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Internal IP Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 10.100.4.12"
                  value={serverForm.ip_address}
                  onChange={(e) => setServerForm({ ...serverForm, ip_address: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Criticality Tier</label>
                <select
                  value={serverForm.criticality}
                  onChange={(e) => setServerForm({ ...serverForm, criticality: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="LOW">Low Criticality</option>
                  <option value="MEDIUM">Medium Criticality</option>
                  <option value="HIGH">High Criticality</option>
                  <option value="CRITICAL">Tier-0 Critical Infrastructure</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Server...' : 'Register Server'}
              </button>
            </div>
          </form>
        )}

        {/* 6. Login Event Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Ingest Login / Authentication Checkpoint
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleLogin}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setLoginForm(initialLoginForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account Number</label>
                <input
                  type="text"
                  placeholder="e.g., ACC-1001"
                  value={loginForm.account_number}
                  onChange={(e) => setLoginForm({ ...loginForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Access IP Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 185.220.101.5"
                  value={loginForm.ip_address}
                  onChange={(e) => setLoginForm({ ...loginForm, ip_address: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Device Reference</label>
                <input
                  type="text"
                  placeholder="e.g., DEV-001"
                  value={loginForm.device_ref}
                  onChange={(e) => setLoginForm({ ...loginForm, device_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Authentication Result</label>
                <select
                  value={loginForm.auth_result}
                  onChange={(e) => setLoginForm({ ...loginForm, auth_result: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="SUCCESS">SUCCESS (Authorized)</option>
                  <option value="FAILED">FAILED (Wrong Password)</option>
                  <option value="MFA_FAILED">MFA_FAILED (OTP Mismatch)</option>
                  <option value="BLOCKED">BLOCKED (Locked Account)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Login...' : 'Ingest Login Event'}
              </button>
            </div>
          </form>
        )}

        {/* 7. Transaction Form */}
        {activeTab === 'transaction' && (
          <form onSubmit={handleTxSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Ingest Financial Transaction
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleTx}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setTxForm(initialTxForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Source Account Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ACC-1001"
                  value={txForm.account_number}
                  onChange={(e) => setTxForm({ ...txForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (INR)</label>
                <input
                  type="number"
                  required
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Beneficiary Reference</label>
                <input
                  type="text"
                  placeholder="e.g., BEN-9981-MUMBAI"
                  value={txForm.beneficiary_ref}
                  onChange={(e) => setTxForm({ ...txForm, beneficiary_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="is_new_ben"
                  checked={txForm.is_new_beneficiary}
                  onChange={(e) => setTxForm({ ...txForm, is_new_beneficiary: e.target.checked })}
                  className="rounded bg-cyber-900 border-slate-700 text-cyan-400 cursor-pointer"
                />
                <label htmlFor="is_new_ben" className="text-xs text-slate-300 cursor-pointer">
                  Newly Registered Beneficiary (Fraud Anomaly Flag)
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Device Reference</label>
                <input
                  type="text"
                  placeholder="e.g., DEV-001"
                  value={txForm.device_ref}
                  onChange={(e) => setTxForm({ ...txForm, device_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Transaction IP Address</label>
                <input
                  type="text"
                  placeholder="e.g., 185.220.101.5"
                  value={txForm.ip_address}
                  onChange={(e) => setTxForm({ ...txForm, ip_address: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Transaction...' : 'Ingest Transaction'}
              </button>
            </div>
          </form>
        )}

        {/* 8. Security Event Form */}
        {activeTab === 'sec_event' && (
          <form onSubmit={handleSecEventSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Ingest Security Event / SIEM Alert
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleSecEvent}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setSecEventForm(initialSecEventForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Event Type</label>
                <select
                  value={secEventForm.event_type}
                  onChange={(e) => setSecEventForm({ ...secEventForm, event_type: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="PASSWORD_CHANGE">PASSWORD_CHANGE (Account Takeover Indicator)</option>
                  <option value="MFA_RESET">MFA_RESET (Privileged Security Change)</option>
                  <option value="FAILED_LOGINS">FAILED_LOGINS (Brute Force Anomaly)</option>
                  <option value="PRIVILEGE_ESCALATION">PRIVILEGE_ESCALATION</option>
                  <option value="MALWARE_DETECTED">MALWARE_DETECTED (EDR Telemetry)</option>
                  <option value="PORT_SCAN">PORT_SCAN (Perimeter Intrusion)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Severity</label>
                <select
                  value={secEventForm.severity}
                  onChange={(e) => setSecEventForm({ ...secEventForm, severity: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Account Number</label>
                <input
                  type="text"
                  placeholder="e.g., ACC-1001"
                  value={secEventForm.account_number}
                  onChange={(e) => setSecEventForm({ ...secEventForm, account_number: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Server (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., SRV-CORE-01"
                  value={secEventForm.server_ref}
                  onChange={(e) => setSecEventForm({ ...secEventForm, server_ref: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Alert Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g., Customer credentials updated immediately prior to high-value wire dispatch."
                  value={secEventForm.description}
                  onChange={(e) => setSecEventForm({ ...secEventForm, description: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Security Event...' : 'Ingest Security Event'}
              </button>
            </div>
          </form>
        )}

        {/* 9. Threat Indicator Form */}
        {activeTab === 'threat' && (
          <form onSubmit={handleThreatSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Register Cyber Threat Indicator (IOC)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillSampleThreat}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setThreatForm(initialThreatForm)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-400 bg-cyber-900 border border-slate-700 rounded-lg hover:text-slate-200 hover:bg-cyber-800 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Indicator Type</label>
                <select
                  value={threatForm.indicator_type}
                  onChange={(e) => setThreatForm({ ...threatForm, indicator_type: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="IP">IP Address</option>
                  <option value="DOMAIN">Malicious Domain</option>
                  <option value="HASH">Malware Binary Hash (SHA256)</option>
                  <option value="URL">Phishing URL</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Indicator Value</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 185.220.101.5 or evil-bank-phish.net"
                  value={threatForm.indicator_value}
                  onChange={(e) => setThreatForm({ ...threatForm, indicator_value: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Threat Reputation</label>
                <select
                  value={threatForm.reputation}
                  onChange={(e) => setThreatForm({ ...threatForm, reputation: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="SUSPICIOUS">Suspicious</option>
                  <option value="MALICIOUS">Confirmed Malicious</option>
                  <option value="UNKNOWN">Unknown / Under Review</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Severity</label>
                <select
                  value={threatForm.severity}
                  onChange={(e) => setThreatForm({ ...threatForm, severity: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Threat Description & Intel Source</label>
                <textarea
                  rows={2}
                  placeholder="e.g., FS-ISAC Alert #9921: Threat actor infrastructure used in account takeover credential stuffing."
                  value={threatForm.description}
                  onChange={(e) => setThreatForm({ ...threatForm, description: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition shadow glow-cyan cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? 'Ingesting Threat...' : 'Register Threat Indicator'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
