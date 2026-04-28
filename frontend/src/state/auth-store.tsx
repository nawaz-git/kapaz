"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { setAccessToken } from "@/lib/api";
import * as auth from "@/lib/auth";
import type { ApiError, LoginInput, RegisterInput, User } from "@/lib/types";

type AuthStatus = "idle" | "loading" | "authenticated" | "anonymous";

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  status: AuthStatus;
  error: ApiError | null;
  isAuthenticated: boolean;
  restoreSession: () => Promise<User | null>;
  register: (input: RegisterInput) => Promise<User>;
  login: (input: LoginInput) => Promise<User>;
  logout: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [error, setError] = useState<ApiError | null>(null);

  const applySession = useCallback((nextUser: User, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    setAccessToken(nextToken);
    setStatus("authenticated");
    setError(null);
  }, []);

  const restoreSession = useCallback(async () => {
    setStatus("loading");

    const currentUserResult = await auth.loadCurrentUser();

    if (currentUserResult.ok) {
      setUser(currentUserResult.data.user);
      setStatus("authenticated");
      setError(null);
      return currentUserResult.data.user;
    }

    const refreshResult = await auth.refreshSession();

    if (refreshResult.ok) {
      applySession(refreshResult.data.user, refreshResult.data.accessToken);
      return refreshResult.data.user;
    }

    setUser(null);
    setToken(null);
    setAccessToken(null);
    setStatus("anonymous");
    setError(refreshResult.error.code === "UNAUTHORIZED" ? null : refreshResult.error);
    return null;
  }, [applySession]);

  const registerAction = useCallback(
    async (input: RegisterInput) => {
      setStatus("loading");
      const result = await auth.register(input);

      if (!result.ok) {
        setStatus(user ? "authenticated" : "anonymous");
        setError(result.error);
        throw result.error;
      }

      applySession(result.data.user, result.data.accessToken);
      return result.data.user;
    },
    [applySession, user],
  );

  const loginAction = useCallback(
    async (input: LoginInput) => {
      setStatus("loading");
      const result = await auth.login(input);

      if (!result.ok) {
        setStatus(user ? "authenticated" : "anonymous");
        setError(result.error);
        throw result.error;
      }

      applySession(result.data.user, result.data.accessToken);
      return result.data.user;
    },
    [applySession, user],
  );

  const logoutAction = useCallback(async () => {
    await auth.logout();
    setUser(null);
    setToken(null);
    setAccessToken(null);
    setStatus("anonymous");
    setError(null);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void restoreSession();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [restoreSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken: token,
      status,
      error,
      isAuthenticated: status === "authenticated" && Boolean(user),
      restoreSession,
      register: registerAction,
      login: loginAction,
      logout: logoutAction,
      clearError: () => setError(null),
    }),
    [error, loginAction, logoutAction, registerAction, restoreSession, status, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
