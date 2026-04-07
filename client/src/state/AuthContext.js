import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'auth';

function loadAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    return { token: parsed.token || null, user: parsed.user || null };
  } catch (e) {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const initial = loadAuth();
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);

  const value = useMemo(() => {
    function setAuth(nextToken, nextUser) {
      setToken(nextToken);
      setUser(nextUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
    }

    function logout() {
      setToken(null);
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
    }

    return { token, user, setAuth, logout };
  }, [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
