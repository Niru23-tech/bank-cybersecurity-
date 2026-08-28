import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  FilePlus,
  PlayCircle,
  AlertTriangle,
  CheckSquare,
  Server,
  Network,
  History,
  LogOut,
  User as UserIcon,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { UserProfileModal } from './UserProfileModal';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);

  const navItems = [
    { to: '/', label: 'SOC Dashboard', icon: LayoutDashboard },
    { to: '/ingestion', label: 'Data Ingestion', icon: FilePlus },
    { to: '/simulator', label: 'Attack Simulator', icon: PlayCircle },
    { to: '/incidents', label: 'Incidents & Workspace', icon: AlertTriangle },
    { to: '/responses', label: 'Response Actions', icon: CheckSquare },
    { to: '/servers', label: 'Server Monitoring', icon: Server },
    { to: '/integrations', label: 'Bank Integrations', icon: Network },
    { to: '/audit', label: 'Audit Trail', icon: History },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <aside className="w-64 bg-cyber-850 border-r border-slate-800/80 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400 glow-cyan">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider text-slate-100 uppercase">
                BANK <span className="text-cyan-400">CYBER</span>SEC
              </h1>
              <p className="text-[10px] font-mono text-cyan-500/80 tracking-tight">AI & FRAUD CORRELATION</p>
            </div>
          </div>

          {/* Operating Mode Indicator */}
          <div className="m-4 p-2.5 rounded-lg bg-cyber-900 border border-cyan-900/40 text-[11px] space-y-1">
            <div className="flex items-center justify-between text-cyan-400 font-mono font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                MODE: DEV / TEST
              </span>
              <span className="text-[9px] px-1 py-0.5 bg-cyan-950 rounded text-cyan-300">MANUAL</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Manual Ingestion Active. Zero Demo Data Enforced.
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition ${
                      isActive
                        ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40 glow-cyan shadow'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-cyber-800/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-cyber-900/80">
          <div className="flex items-center justify-between gap-2">
            {/* Clickable Profile Card */}
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              title="Click to view full operator details & permissions"
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-cyber-800/80 border border-transparent hover:border-cyan-500/30 transition text-left flex-1 min-w-0 group cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-400 group-hover:glow-cyan transition shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="truncate min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 transition truncate">
                  {user?.full_name || 'Security Analyst'}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                    {user?.role || 'ANALYST'}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono group-hover:text-slate-400">&bull; Profile</span>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition shrink-0" />
            </button>

            {/* Direct Logout Button */}
            <button
              onClick={handleLogout}
              title="Sign out of Security Console"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-transparent hover:border-rose-600/30 transition shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* User Profile Modal */}
      <UserProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};

