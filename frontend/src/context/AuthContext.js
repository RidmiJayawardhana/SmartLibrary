import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(() => { try { return JSON.parse(localStorage.getItem('sl_user')); } catch { return null; } });
  const [token, setToken]     = useState(() => localStorage.getItem('sl_token'));
  const [loading, setLoading] = useState(true);

  const login = useCallback((userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('sl_token', userToken);
    localStorage.setItem('sl_user', JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sl_token');
    localStorage.removeItem('sl_user');
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
      localStorage.setItem('sl_user', JSON.stringify(data.user));
    } catch {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    if (token) { refreshUser().finally(() => setLoading(false)); }
    else setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser, isAdmin: user?.role === 'admin', isLibrarian: user?.role === 'librarian', isMember: user?.role === 'member' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
