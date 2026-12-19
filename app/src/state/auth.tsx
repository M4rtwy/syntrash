import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Demo auth. There is no server yet, so the "account" lives only in this browser.
 * The shape (user, signUp, logIn, logOut) is what a real backend will plug into later.
 */
export type User = { name: string };

type Auth = {
  user: User | null;
  signUp: (name: string) => void;
  logIn: (name: string) => void;
  logOut: () => void;
};

const KEY = "syntrash.user.v1";
const AuthContext = createContext<Auth | null>(null);

function load(): User | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(load);

  const set = useCallback((name: string) => {
    const u = { name: name.trim() };
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const logOut = useCallback(() => {
    localStorage.removeItem(KEY);
    setUser(null);
  }, []);

  const value = useMemo<Auth>(() => ({ user, signUp: set, logIn: set, logOut }), [user, set, logOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
