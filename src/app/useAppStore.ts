// ─── Global App State ─────────────────────────────────────────────────────────
// Lightweight store using React context + useState.
// Import { useAppStore } in any component to access shared state.

import { useState, useEffect, useCallback, createContext, useContext, useRef } from "react";
import { AuthUser, authApi, tokenStore, userStore, setSessionExpiredHandler, notificationsApi, messagesApi } from "./api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AppRole = AuthUser["type_utilisateur"] | null;

export interface AppState {
  currentUser: AuthUser | null;
  token: string | null;
  role: AppRole;
  authLoading: boolean;
  apiLoading: boolean;
  notificationsUnreadCount: number;
  messagesUnreadCount: number;
  // Actions
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshCounts: () => Promise<void>;
  setApiLoading: (v: boolean) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const AppContext = createContext<AppState | null>(null);

export function useAppStore(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}

// ─── Provider hook (used once at the root) ───────────────────────────────────

export function useAppStoreRoot(): AppState {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(userStore.get());
  const [token, setToken] = useState<string | null>(tokenStore.get());
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [notificationsUnreadCount, setNotificationsUnreadCount] = useState(0);
  const [messagesUnreadCount, setMessagesUnreadCount] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const role: AppRole = currentUser?.type_utilisateur ?? null;

  const logout = useCallback(() => {
    tokenStore.clear();
    userStore.clear();
    setCurrentUser(null);
    setToken(null);
    setNotificationsUnreadCount(0);
    setMessagesUnreadCount(0);
    if (pollRef.current) clearInterval(pollRef.current);
  }, []);

  const login = useCallback((user: AuthUser, tok: string) => {
    tokenStore.set(tok);
    userStore.set(user);
    setCurrentUser(user);
    setToken(tok);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      userStore.set(res.data);
      setCurrentUser(res.data);
    } catch {
      logout();
    }
  }, [logout]);

  const refreshCounts = useCallback(async () => {
    if (!tokenStore.get()) return;
    try {
      const [notif, msgs] = await Promise.allSettled([
        notificationsApi.unreadCount(),
        messagesApi.unreadCount(),
      ]);
      if (notif.status === "fulfilled") setNotificationsUnreadCount(notif.value.data.count);
      if (msgs.status === "fulfilled") setMessagesUnreadCount(msgs.value.data.count);
    } catch {
      // silently fail — counts are non-critical
    }
  }, []);

  // Restore session on mount
  useEffect(() => {
    const tok = tokenStore.get();
    if (!tok) { setAuthLoading(false); return; }
    authApi.me()
      .then((res) => {
        userStore.set(res.data);
        setCurrentUser(res.data);
        setToken(tok);
      })
      .catch(() => {
        tokenStore.clear();
        userStore.clear();
        setCurrentUser(null);
        setToken(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // Register global session-expired handler
  useEffect(() => {
    setSessionExpiredHandler(() => {
      logout();
    });
  }, [logout]);

  // Poll unread counts every 60s when logged in
  useEffect(() => {
    if (!token) return;
    refreshCounts();
    pollRef.current = setInterval(refreshCounts, 60_000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [token, refreshCounts]);

  return {
    currentUser,
    token,
    role,
    authLoading,
    apiLoading,
    notificationsUnreadCount,
    messagesUnreadCount,
    login,
    logout,
    refreshUser,
    refreshCounts,
    setApiLoading,
  };
}
