'use client';

import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { authClient } from '../lib/auth-client';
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

  // Silent session restore on app mount (Express refresh cookie or Better Auth JWT)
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
        try {
          const { data: tokenData } = await authClient.token();
          if (tokenData?.token) {
            const exchanged = await authService.betterAuthExchange(tokenData.token);
            if (!mounted) return;
            setAccessToken(exchanged.accessToken);
            setUser(exchanged.user);
            scheduleAutoRefresh(exchanged.accessToken);
            return;
          }
        } catch {
          // No active Better Auth session either
        }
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
    async ({ email, password }) => {
      // 1. Try Better Auth sign-in first
      const { error } = await authClient.signIn.email({ email, password });
      if (!error) {
        const { data: tokenData, error: tokenErr } = await authClient.token();
        if (!tokenErr && tokenData?.token) {
          const exchanged = await authService.betterAuthExchange(tokenData.token);
          setAccessToken(exchanged.accessToken);
          setUser(exchanged.user);
          scheduleAutoRefresh(exchanged.accessToken);
          return exchanged.user;
        }
      }

      // 2. Fallback to Express JWT login for pre-seeded accounts
      const data = await authService.login({ email, password });
      setAccessToken(data.accessToken);
      setUser(data.user);
      scheduleAutoRefresh(data.accessToken);
      return data.user;
    },
    [scheduleAutoRefresh]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      // Sign up with Better Auth
      const { error } = await authClient.signUp.email({ name, email, password });
      if (error) {
        throw new Error(error.message || 'Registration failed');
      }

      // Issue Better Auth JWT and exchange for Express JWT
      const { data: tokenData, error: tokenErr } = await authClient.token();
      if (tokenErr || !tokenData?.token) {
        throw new Error(tokenErr?.message || 'Failed to issue Better Auth JWT');
      }

      const exchanged = await authService.betterAuthExchange(tokenData.token);
      setAccessToken(exchanged.accessToken);
      setUser(exchanged.user);
      scheduleAutoRefresh(exchanged.accessToken);
      return exchanged.user;
    },
    [scheduleAutoRefresh]
  );

  const logout = useCallback(async () => {
    try {
      await Promise.allSettled([authClient.signOut(), authService.logout()]);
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
