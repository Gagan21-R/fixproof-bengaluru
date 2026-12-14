import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from './api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [meta, setMeta] = useState({ wards: [], categories: {}, slaHours: {} });

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      return;
    }
    try {
      const { user } = await api('/auth/me');
      setUser(user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    Promise.all([refresh(), api('/meta').then(setMeta).catch(() => {})]).finally(() => setReady(true));
    const onLogout = () => setUser(null);
    window.addEventListener('fixproof:logout', onLogout);
    return () => window.removeEventListener('fixproof:logout', onLogout);
  }, [refresh]);

  const login = async (email, password) => {
    const r = await api('/auth/login', { method: 'POST', body: { email, password } });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  };

  const register = async (name, email, password) => {
    const r = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, ready, meta, login, register, logout, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

export function homeFor(user) {
  if (!user) return '/';
  if (user.role === 'admin') return '/admin';
  if (user.role === 'officer') return '/officer';
  return '/me';
}
