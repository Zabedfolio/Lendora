'use client';

import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { authService } from '../services/authService';
import { setAccessToken, setOnLogout } from '../services/api';

export const AuthContext = createContext(null);

function decodeJwtExpMs(token) {
  try {
    const [, payloadB64] = token.split('.');
    if (!payloadB64) return null;
    const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json);
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshTimerRef = useRef(null);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const clearSession = useCallback(() => {
    clearRefreshTimer();
    setAccessToken(null);
    setUser(null);
  }, [clearRefreshTimer]);

  const scheduleAutoRefresh = useCallback(
    (token) => {
      clearRefreshTimer();
      const expMs = decodeJwtExpMs(token);
      if (!expMs) return;

      // Refresh 60 seconds before expiry (minimum 5s delay)
      const refreshInMs = Math.max(5000, expMs - Date.now() - 60_000);
      refreshTimerRef.current = setTimeout(async () => {
        try {
          const data = await authService.refreshToken();
          setAccessToken(data.accessToken);
          setUser(data.user);
          scheduleAutoRefresh(data.accessToken);
        } catch {
          clearSession();
        }
      }, refreshInMs);
    },
    [clearRefreshTimer, clearSession]
  );

  useEffect(() => {
    setOnLogout(clearSession);
    return () => clearRefreshTimer();
  }, [clearSession, clearRefreshTimer]);

  // Silent session restore on app mount
  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      try {
        const data = await authService.refreshToken();
        if (!mounted) return;
        setAccessToken(data.accessToken);
        setUser(data.user);
        scheduleAutoRefresh(data.accessToken);
      } catch {
        if (mounted) clearSession();
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restoreSession();
    return () => {
      mounted = false;
    };
  }, [clearSession, scheduleAutoRefresh]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      setAccessToken(data.accessToken);
      setUser(data.user);
      scheduleAutoRefresh(data.accessToken);
      return data.user;
    },
    [scheduleAutoRefresh]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      setAccessToken(data.accessToken);
      setUser(data.user);
      scheduleAutoRefresh(data.accessToken);
      return data.user;
    },
    [scheduleAutoRefresh]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const data = await authService.getMe();
    setUser(data.user);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
