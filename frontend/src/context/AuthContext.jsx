import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('mce_lf_token'));
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('mce_lf_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem('mce_lf_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('mce_lf_token', nextToken);
    localStorage.setItem('mce_lf_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mce_lf_token');
    localStorage.removeItem('mce_lf_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setInitializing(false);
      return;
    }
    let cancelled = false;
    api.getProfile()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile);
          localStorage.setItem('mce_lf_user', JSON.stringify(profile));
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = useCallback(async (credentials) => {
    const res = await api.login(credentials);
    saveSession(res.token, res.user);
    return res.user;
  }, [saveSession]);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    saveSession(res.token, res.user);
    return res.user;
  }, [saveSession]);

  const updateUser = useCallback((updatedProfile) => {
    setUser(updatedProfile);
    localStorage.setItem('mce_lf_user', JSON.stringify(updatedProfile));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        initializing,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
