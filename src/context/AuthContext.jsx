import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginAPI, register as registerAPI } from '../api/auth.service.js';

const STORAGE_KEY = 'sop_web_application_user';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data?.user || !parsed?.data?.token) return null;
    return parsed.data.user;
  } catch {
    return null;
  }
}

export const AuthProvider = function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize user from localStorage on mount
  useEffect(() => {
    const storedUser = loadStoredUser();
    setUser(storedUser);
    setLoading(false);
  }, []);

  const login = useCallback(async (name, password) => {
    setLoading(true);
    try {
      const response = await loginAPI(name, password);
      if (response.success) {
        setUser(response.data.user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
        return { ok: true, user: response.data.user };
      } else {
        return { ok: false, error: response.message || 'Login failed' };
      }
    } catch (error) {
      return { ok: false, error: error.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      loading
    }),
    [user, login, logout, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
