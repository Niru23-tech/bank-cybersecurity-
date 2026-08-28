import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  User as UserIcon,
  Mail,
  ShieldAlert,
  KeyRound,
  UserPlus,
  LogIn,
  Key,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/api';

export const LoginPage: React.FC = () => {
  const { setupStatus, login, refreshSetupStatus } = useAuth();
  const navigate = useNavigate();

  // Mode: 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD'
  const [activeMode, setActiveMode] = useState<'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD'>('LOGIN');

  // Login form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginMfaCode, setLoginMfaCode] = useState('');

  // Register form state (New Users)
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('ANALYST');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Forgot Password form state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // First-time setup state
  const [setupFullName, setSetupFullName] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isFirstTime = setupStatus?.is_initialized === false;

  const clearAlerts = () => {
    setError(null);
    setSuccessMsg(null);
  };

  const formatError = (err: any, fallback: string): string => {
    if (!err) return fallback;
    const detail = err.response?.data?.detail;
    if (detail) {
      if (typeof detail === 'string') return detail;
      if (Array.isArray(detail)) {
        return detail.map((d: any) => `${d.loc ? d.loc.slice(-1) + ': ' : ''}${d.msg}`).join(', ');
      }
      if (typeof detail === 'object') return JSON.stringify(detail);
    }
    if (err.message === 'Network Error' || !err.response) {
      return 'Cannot connect to backend server (http://localhost:8000). Please ensure backend is running.';
    }
    return err.response?.data?.message || err.message || fallback;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);

    try {
      const res = await authService.login({
        username: loginUsername.trim(),
        password: loginPassword,
        mfa_code: loginMfaCode || undefined,
      });
      login(res.access_token, res.user);
      navigate('/');
    } catch (err: any) {
      setError(formatError(err, 'Authentication failed. Please verify your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (regPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await authService.register({
        full_name: regFullName.trim(),
        username: regUsername.trim(),
        email: regEmail.trim(),
        role: regRole,
        password: regPassword,
      });

      // Automatically authenticate newly registered user
      try {
        const loginRes = await authService.login({
          username: regUsername.trim(),
          password: regPassword,
        });
        login(loginRes.access_token, loginRes.user);
        navigate('/');
      } catch {
        setSuccessMsg(`Account created for ${regUsername}. Please log in.`);
        setLoginUsername(regUsername.trim());
        setLoginPassword(regPassword);
        setActiveMode('LOGIN');
      }
    } catch (err: any) {
      setError(formatError(err, 'Failed to register account.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({
        username_or_email: resetIdentifier.trim(),
        new_password: newPassword,
      });
      setSuccessMsg(res.message || 'Password updated immediately. Please log in with your new password.');
      setLoginUsername(resetIdentifier.trim());
      setLoginPassword(newPassword);
      setActiveMode('LOGIN');
    } catch (err: any) {
      setError(formatError(err, 'Failed to reset password. Verify username or email.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    if (setupPassword !== setupConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (setupPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await authService.setupAdmin({
        full_name: setupFullName.trim(),
        username: setupUsername.trim(),
        email: setupEmail.trim(),
        password: setupPassword,
        role: 'ADMIN',
      });
      await refreshSetupStatus();

      // Automatically authenticate initial admin
      try {
        const loginRes = await authService.login({
          username: setupUsername.trim(),
          password: setupPassword,
        });
        login(loginRes.access_token, loginRes.user);
        navigate('/');
      } catch {
        setSuccessMsg('Master Security Administrator initialized. Please log in.');
        setLoginUsername(setupUsername.trim());
        setLoginPassword(setupPassword);
        setActiveMode('LOGIN');
      }
    } catch (err: any) {
      setError(formatError(err, 'Failed to initialize administrator.'));
    } finally {
      setLoading(false);
    }
  };

  const quickFillSampleUser = () => {
    const rnd = Math.floor(100 + Math.random() * 900);
    setRegFullName(`Security Analyst Saro ${rnd}`);
    setRegUsername(`analyst_saro_${rnd}`);
    setRegEmail(`saro_${rnd}@bank.internal`);
    setRegRole('ANALYST');
    setRegPassword('Admin@123456');
    setRegConfirmPassword('Admin@123456');
  };

  return (
    <div className="min-h-screen bg-cyber-900 flex flex-col items-center justify-center p-4 selection:bg-cyan-500/30">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-cyan-950 border border-cyan-500/40 text-cyan-400 glow-cyan mb-2">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            BANK <span className="text-cyan-400">CYBER</span>SEC
          </h2>
          <p className="text-xs font-mono text-cyan-400/80">AI CYBERSECURITY &amp; FRAUD CORRELATION PLATFORM</p>
        </div>

        {/* Main Card */}
        <div className="glass-panel-glow p-7 rounded-2xl space-y-5 border border-slate-800">
          {/* Top Tabs (Sign In / Register & Log In) when not in first-time setup */}
          {!isFirstTime && activeMode !== 'FORGOT_PASSWORD' && (
            <div className="grid grid-cols-2 p-1 bg-cyber-900 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('LOGIN');
                  clearAlerts();
                }}
                className={`flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition ${
                  activeMode === 'LOGIN'
                    ? 'bg-cyan-500 text-cyan-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                Log In (Existing)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMode('REGISTER');
                  clearAlerts();
                }}
                className={`flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition ${
                  activeMode === 'REGISTER'
                    ? 'bg-cyan-500 text-cyan-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Sign In (New User)
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-600/40 text-emerald-300 text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. First-time Admin Initialization */}
          {isFirstTime ? (
            <form onSubmit={handleSetupAdmin} className="space-y-4">
              <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-900/60 text-xs text-cyan-300">
                <span className="font-bold">Zero-Seed Database Detected:</span> Register the master Lead Security
                Administrator account to initialize platform authentication.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    placeholder="Chief Security Officer"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Username</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={setupUsername}
                    onChange={(e) => setSetupUsername(e.target.value)}
                    placeholder="sec_admin"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Bank Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    placeholder="security@bank.internal"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Master Password (min 8 chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Master Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={setupConfirmPassword}
                    onChange={(e) => setSetupConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition duration-200 shadow-lg glow-cyan"
              >
                {loading ? 'Initializing Administrator...' : 'Initialize Master Administrator'}
              </button>
            </form>
          ) : activeMode === 'REGISTER' ? (
            /* 2. New User Sign In / Registration */
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-semibold text-slate-300">Create Security Account</span>
                <button
                  type="button"
                  onClick={quickFillSampleUser}
                  className="text-[11px] font-mono font-semibold text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer"
                >
                  ⚡ Auto-Fill Sample
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="e.g., Security Analyst Rajesh"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="e.g., analyst_rajesh"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Bank Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="rajesh@bank.internal"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="ANALYST">SOC Analyst (Investigation &amp; Ingestion)</option>
                  <option value="AUDITOR">Compliance Auditor (Read-Only &amp; Audit Trail)</option>
                  <option value="ADMIN">Security Administrator (Full Governance)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password (min 8 chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition duration-200 shadow-lg glow-cyan"
              >
                {loading ? 'Creating Account...' : 'Register User Account'}
              </button>
            </form>
          ) : activeMode === 'FORGOT_PASSWORD' ? (
            /* 3. Immediate Forgot / Change Password Form */
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveMode('LOGIN');
                    clearAlerts();
                  }}
                  className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Log In
                </button>
                <span className="text-[11px] font-mono text-slate-400 uppercase">Immediate Reset</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Enter your registered username or official email to immediately update your account password.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Username or Official Email</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="e.g., sec_admin or analyst@bank.internal"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Password (min 8 chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition duration-200 shadow-lg glow-emerald"
              >
                {loading ? 'Updating Password...' : 'Change Password Immediately'}
              </button>
            </form>
          ) : (
            /* 4. Standard Secure Login Form */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Username / Employee ID</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMode('FORGOT_PASSWORD');
                      setResetIdentifier(loginUsername);
                      clearAlerts();
                    }}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  MFA One-Time Token <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={loginMfaCode}
                    onChange={(e) => setLoginMfaCode(e.target.value)}
                    placeholder="6-digit authenticator OTP"
                    maxLength={6}
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg bg-cyber-850 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition duration-200 shadow-lg glow-cyan"
              >
                {loading ? 'Authenticating...' : 'Authorize Access'}
              </button>
            </form>
          )}
        </div>

        {/* Security Notice */}
        <p className="text-[11px] text-center text-slate-500">
          Bank Internal Restricted System &bull; All activity monitored and audited per RBI/SOC Guidelines
        </p>
      </div>
    </div>
  );
};
