import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/api";
import { User } from "../types";

interface AuthValue {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}
const AuthContext = createContext<AuthValue | null>(null);

const stored = (): User | null => {
  try { return JSON.parse(localStorage.getItem("user") ?? "null"); } catch { return null; }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(stored);

  const save = (r: { token: string; user: User }) => {
    localStorage.setItem("token", r.token);
    localStorage.setItem("user", JSON.stringify(r.user));
    setUser(r.user);
    return r.user;
  };
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const value = useMemo<AuthValue>(() => ({
    user, logout,
    login: async (email, password) => save(await authApi.login({ email, password })),
    register: async (name, email, password) => save(await authApi.register({ name, email, password })),
  }), [user, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
