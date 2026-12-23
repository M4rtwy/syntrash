import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaults, normalize, type Progress } from "./game";
import { setSoundEnabled } from "./sound";

export type { Progress } from "./game";

const KEY = "syntrash.progress.v4";

function load(now: number): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Progress>;
      if (saved.v === 4) return normalize({ ...defaults(now), ...saved } as Progress, now);
    }
  } catch {
    /* ignore a broken value */
  }
  return defaults(now);
}

type Ctx = {
  progress: Progress;
  /** The current time, refreshed every few seconds (for timers and the day change). */
  now: number;
  /** Replace the state with the result of one of the functions in game.ts. */
  commit: (next: Progress) => void;
  update: (patch: Partial<Progress>) => void;
};
const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => {
    const now = Date.now();
    return { p: load(now), now };
  });
  const latest = useRef(state.p);
  latest.current = state.p;

  // keep time moving: hearts come back, midnight starts a new day
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setState((s) => ({ p: normalize(s.p, now), now }));
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state.p));
  }, [state.p]);

  // another tab saved: take its progress over, or this tab would later write its older copy back over it
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEY || event.newValue === null) return;
      const now = Date.now();
      setState({ p: load(now), now });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.ligatures = state.p.settings.ligatures ? "on" : "off";
  }, [state.p.settings.ligatures]);

  useEffect(() => {
    setSoundEnabled(state.p.settings.sound);
  }, [state.p.settings.sound]);

  const commit = useCallback((next: Progress) => {
    const now = Date.now();
    setState({ p: normalize(next, now), now });
  }, []);
  const update = useCallback((patch: Partial<Progress>) => commit({ ...latest.current, ...patch }), [commit]);

  const value = useMemo(() => ({ progress: state.p, now: state.now, commit, update }), [state, commit, update]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}

/** A clock that ticks every second, for countdowns. */
export function useClock(ms = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

/** m:ss for a number of milliseconds. */
export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
