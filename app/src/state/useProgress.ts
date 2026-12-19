import { useCallback, useEffect, useState } from "react";

export type Progress = {
  streak: number;
  gems: number;
  hearts: number;
  xp: number;
  /** How many lessons of the course are finished (in order). */
  completed: number;
};

const KEY = "syntrash.progress.v2";

const initial: Progress = { streak: 7, gems: 240, hearts: 5, xp: 1240, completed: 2 };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial, ...JSON.parse(raw) };
  } catch {
    /* ignore a broken value */
  }
  return initial;
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(progress));
  }, [progress]);

  const update = useCallback((patch: Partial<Progress>) => setProgress((p) => ({ ...p, ...patch })), []);
  return { progress, update };
}
