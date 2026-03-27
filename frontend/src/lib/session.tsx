"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Role = "organizer" | "attendee" | "staff";

export type Session = {
  userId: number;
  role: Role;
} | null;

type SessionContextValue = {
  session: Session;
  signIn: (userId: number, role: Role) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | undefined>(undefined);
const STORAGE_KEY = "event-app-session";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Session;
        if (parsed && typeof parsed.userId === "number" && parsed.role) {
          setSession(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      signIn: (userId, role) => {
        const next = { userId, role };
        setSession(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      },
      signOut: () => {
        setSession(null);
        localStorage.removeItem(STORAGE_KEY);
      }
    }),
    [session]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
