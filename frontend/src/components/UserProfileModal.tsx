import React, { useState } from 'react';
import {
  User as UserIcon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Mail,
  Key,
  Clock,
  LogOut,
  X,
  CheckCircle,
  Copy,
  RefreshCw,
  Award,
  Lock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const [copied, setCopied] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [refreshMsg, setRefreshMsg] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  const handleCopyDetails = () => {
    const details = `User: ${user.full_name} (@${user.username})\nRole: ${user.role}\nEmail: ${user.email}\nStatus: ${user.is_active ? 'Active' : 'Inactive'}\nMFA: ${user.mfa_enabled ? 'Enabled' : 'Disabled'}`;
    navigator.clipboard.writeText(details);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRefreshProfile = async () => {
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const me = await authService.getMe();
      localStorage.setItem('bank_cybersec_user', JSON.stringify(me));
      setRefreshMsg('Profile synchronised with core security directory.');
      setTimeout(() => setRefreshMsg(null), 3000);
    } catch {
      setRefreshMsg('Failed to refresh profile.');
    } finally {
      setRefreshing(false);
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-rose-950/80 text-rose-300 border-rose-500/50 shadow-rose-950/50';
      case 'AUDITOR':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/50 shadow-amber-950/50';
      default:
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50 shadow-cyan-950/50';
    }
  };

  const permissions = [
    {
      title: 'Telemetry & Entity Ingestion',
      desc: 'Authorized to ingest accounts, IP indicators, servers, and security events',
      allowed: true,
    },
    {
      title: 'Attack Simulator Workbench',
      desc: 'Can assemble 9-step attack trajectories and execute AI correlations',
      allowed: true,
    },
    {
      title: 'Human-in-the-Loop Mitigation Sign-Off',
      desc: 'Can review, approve, or reject destructive mitigation actions',
      allowed: user.role === 'ADMIN' || user.role === 'ANALYST',
    },
    {
      title: 'Audit Trail & Compliance Access',
      desc: 'Full visibility over immutable operations and operator access logs',
      allowed: true,
    },
    {
      title: 'Security Administration & User Governance',
      desc: 'Manage administrative roles, passwords, and security controls',
      allowed: user.role === 'ADMIN',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-2xl bg-cyber-850 border border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-cyber-900 via-cyber-850 to-cyber-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400 glow-cyan">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                Security Operator Profile
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getRoleBadgeStyle(user.role)}`}>
                  {user.role}
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-mono">Authenticated Security Personnel &bull; Tier-1 SOC</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-cyber-800 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {refreshMsg && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{refreshMsg}</span>
            </div>
          )}

          {/* User Profile Card */}
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-900 to-indigo-800 border border-cyan-400/30 flex items-center justify-center text-lg font-bold text-cyan-200">
                  {user.full_name
                    ? user.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : user.username.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">{user.full_name || 'Security Operator'}</h3>
                  <p className="text-xs font-mono text-cyan-400">@{user.username}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRefreshProfile}
                  disabled={refreshing}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 bg-cyber-900 border border-slate-700 rounded-lg hover:bg-cyber-800 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  Sync Status
                </button>
                <button
                  onClick={handleCopyDetails}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-500/40 rounded-lg hover:bg-cyan-900/60 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copied!' : 'Copy Info'}
                </button>
              </div>
            </div>

            {/* Grid Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Official Bank Email
                </span>
                <p className="font-mono text-slate-200 font-semibold truncate">{user.email || 'N/A'}</p>
              </div>

              <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Account Status
                </span>
                <p className="font-mono text-emerald-400 font-bold">
                  {user.is_active ? 'ACTIVE & AUTHORIZED' : 'SUSPENDED'}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  MFA / 2FA Multi-Factor
                </span>
                <p className="font-mono text-slate-300 font-semibold">
                  {user.mfa_enabled ? 'Enforced (OTP Active)' : 'Standard Password Auth'}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-cyber-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  Operator Account ID
                </span>
                <p className="font-mono text-slate-300 font-semibold">UID #{user.id}</p>
              </div>
            </div>
          </div>

          {/* Security Clearance & Permissions Matrix */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" />
              Security Clearance &amp; System Entitlements
            </h4>
            <div className="space-y-2">
              {permissions.map((perm, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-cyber-900/80 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-200 block">{perm.title}</span>
                    <span className="text-slate-400 text-[11px]">{perm.desc}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold shrink-0 ${
                      perm.allowed
                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/50'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {perm.allowed ? 'GRANTED' : 'RESTRICTED'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-cyber-900 flex items-center justify-between">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-400 bg-rose-950/40 border border-rose-600/40 rounded-xl hover:bg-rose-900/60 transition shadow"
          >
            <LogOut className="w-4 h-4" />
            Terminate Session &amp; Log Out
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold uppercase tracking-wider text-slate-900 bg-cyan-400 rounded-xl hover:bg-cyan-300 transition shadow glow-cyan"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
