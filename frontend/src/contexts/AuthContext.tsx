import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, FirstTimeSetupStatus } from '../types';
import { authService } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  setupStatus: FirstTimeSetupStatus | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshSetupStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bank_cybersec_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('bank_cybersec_token'));
  const [setupStatus, setSetupStatus] = useState<FirstTimeSetupStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshSetupStatus = async () => {
    try {
      const status = await authService.getSetupStatus();
      setSetupStatus(status);
    } catch (err) {
      console.error('Failed to fetch setup status', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      await refreshSetupStatus();
      if (token) {
        try {
          const me = await authService.getMe();
          setUser(me);
          localStorage.setItem('bank_cybersec_user', JSON.stringify(me));
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    init();
  }, [token]);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('bank_cybersec_token', newToken);
    localStorage.setItem('bank_cybersec_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('bank_cybersec_token');
    localStorage.removeItem('bank_cybersec_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        setupStatus,
        login,
        logout,
        refreshSetupStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
