// The rules of the game as plain functions: no React, no storage, no clock of their own (the caller passes `now`).
// Streaks, hearts that come back with time, XP, gems, quests, the weekly league and the shop all live here,
// so they can be tested with `node --experimental-strip-types src/state/game.test.ts`.

export const MAX_HEARTS = 5;
export const HEART_MS = 30 * 60 * 1000; // one heart every 30 minutes
export const XP_PER_QUESTION = 10;
export const DOUBLE_XP_MS = 15 * 60 * 1000;
export const MAX_FREEZES = 2;
export const SHOP = {
  freeze: { price: 200 },
  hearts: { price: 350 },
  double: { price: 100 },
} as const;
export type ShopItem = keyof typeof SHOP;
export const LEAGUES = ["bronze", "silver", "gold", "diamond"] as const;
export const GOALS = [5, 10, 15, 20] as const;
const DAILY_XP_GOAL: Record<number, number> = { 5: 20, 10: 30, 15: 50, 20: 70 };
export const dailyGoalXp = (p: Progress) => DAILY_XP_GOAL[p.settings.goal] ?? 30;
export const GOAL_BONUS = 10;
export const LEVEL_BONUS = 10;
export const CHEST_GEMS = 50;
export const MONTHLY_GOAL = 30;
export const MONTHLY_REWARD = 100;

export type Level = "new" | "some" | "builder";
export type Settings = { goal: 5 | 10 | 15 | 20; ligatures: boolean; sound: boolean; goalSet: boolean };
export type Progress = {
  v: 4;
  streak: number;
  longest: number;
  /** The last day (YYYY-MM-DD) a lesson was finished. */
  lastDay: string;
  /** Days a lesson was finished, and days a streak freeze covered (the last 60 of each). */
  days: string[];
  frozenDays: string[];
  /** Courses whose reward chest was opened, and the best speed round score. */
  chests: string[];
  bestSpeed: number;
  gems: number;
  hearts: number;
  /** When the next heart starts counting (ms), 0 while the hearts are full. */
  heartsAt: number;
  xp: number;
  /** The course being learned (an id from data/course.ts), null until the first one is picked. */
  course: string | null;
  /** How many lessons of each course are finished (in order). */
  completed: Record<string, number>;
  /** What the start of each course found out: from the questions or from the person's own answer. */
  levels: Record<string, Level>;
  lessonsDone: number;
  perfectLessons: number;
  daysLearned: number;
  freezes: number;
  /** The `lastDay` of a streak that had already run out when a freeze was bought: newer freezes cannot bring it back. */
  brokenAfter: string;
  doubleUntil: number;
  daily: { day: string; xp: number; lessons: number; perfect: number; claimed: string[]; goalDone: boolean };
  month: { id: string; lessons: number; claimed: boolean };
  week: { start: string; xp: number };
  league: number;
  /** What happened at the last weekly rollover. */
  leagueResult: "up" | "down" | "stay" | null;
  /** Exercises answered wrong, as "lesson.key#index". */
  mistakes: string[];
  joined: string;
  settings: Settings;
};

/* ------------------------------------------------------------------ dates */

const pad = (n: number) => String(n).padStart(2, "0");
export const dayOf = (now: number): string => {
  const d = new Date(now);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const utc = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);
/** The Monday of the week a day belongs to. */
export const weekStart = (day: string): string => {
  const d = new Date(utc(day));
  const back = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};
const monthOf = (day: string) => day.slice(0, 7);

/* ------------------------------------------------------------------ state */

export function defaults(now: number): Progress {
  const day = dayOf(now);
  return {
    v: 4, streak: 0, longest: 0, lastDay: "", days: [], frozenDays: [], chests: [], bestSpeed: 0, gems: 0, hearts: MAX_HEARTS, heartsAt: 0, xp: 0, course: null, completed: {}, levels: {},
    lessonsDone: 0, perfectLessons: 0, daysLearned: 0, freezes: 0, brokenAfter: "", doubleUntil: 0,
    daily: { day, xp: 0, lessons: 0, perfect: 0, claimed: [], goalDone: false },
    month: { id: monthOf(day), lessons: 0, claimed: false },
    week: { start: weekStart(day), xp: 0 }, league: 0, leagueResult: null,
    mistakes: [], joined: day, settings: { goal: 10, ligatures: false, sound: true, goalSet: false },
  };
}

/** Brings a state up to date: a new day, week or month, and hearts that came back while the app was closed. */
export function normalize(p: Progress, now: number): Progress {
  let n = p;
  if (n.settings.sound === undefined || n.settings.goalSet === undefined) n = { ...n, settings: { ...defaults(now).settings, ...n.settings } };
  const day = dayOf(now);
  if (n.daily.day !== day) n = { ...n, daily: { day, xp: 0, lessons: 0, perfect: 0, claimed: [], goalDone: false } };
  if (n.month.id !== monthOf(day)) n = { ...n, month: { id: monthOf(day), lessons: 0, claimed: false } };
  const ws = weekStart(day);
  if (n.week.start !== ws) {
    // the week ended: the top 10 move up, the bottom 10 move down, an empty week changes nothing
    const rank = rankIn(n.week.start, n.week.xp, 1);
    let league = n.league;
    let leagueResult: Progress["leagueResult"] = "stay";
    if (n.week.xp > 0 && rank <= 10 && league < LEAGUES.length - 1) { league++; leagueResult = "up"; }
    else if (n.week.xp > 0 && rank > 20 && league > 0) { league--; leagueResult = "down"; }
    n = { ...n, league, leagueResult, week: { start: ws, xp: 0 } };
  }
  if (n.hearts < MAX_HEARTS && n.heartsAt > 0) {
    const got = Math.floor((now - n.heartsAt) / HEART_MS);
    if (got > 0) {
      const hearts = Math.min(MAX_HEARTS, n.hearts + got);
      n = { ...n, hearts, heartsAt: hearts >= MAX_HEARTS ? 0 : n.heartsAt + got * HEART_MS };
    }
  } else if (n.hearts >= MAX_HEARTS && n.heartsAt !== 0) n = { ...n, heartsAt: 0 };
  return n;
}

/** The streak as the app should show it: gone when too many days were missed to be covered by freezes. */
export function displayStreak(p: Progress, now: number): number {
  if (!p.lastDay) return 0;
  const gap = daysBetween(p.lastDay, dayOf(now));
  if (gap <= 1) return p.streak;
  return p.brokenAfter !== p.lastDay && p.freezes >= gap - 1 ? p.streak : 0;
}
export const practicedToday = (p: Progress, now: number) => p.lastDay === dayOf(now);
/** Today is not done yet and the streak will end tonight. */
export const streakAtRisk = (p: Progress, now: number) => displayStreak(p, now) > 0 && !practicedToday(p, now);

export const heartsNextIn = (p: Progress, now: number) => (p.hearts >= MAX_HEARTS || !p.heartsAt ? 0 : Math.max(0, p.heartsAt + HEART_MS - now));
export const doubleActive = (p: Progress, now: number) => p.doubleUntil > now;

export function loseHeart(p: Progress, now: number): Progress {
  if (p.hearts <= 0) return p;
  const hearts = p.hearts - 1;
  return { ...p, hearts, heartsAt: p.heartsAt || now };
}
export function addHearts(p: Progress, n: number): Progress {
  const hearts = Math.min(MAX_HEARTS, p.hearts + n);
  return { ...p, hearts, heartsAt: hearts >= MAX_HEARTS ? 0 : p.heartsAt };
}

/* ------------------------------------------------------------------ finishing lessons */

export type Result = { total: number; mistakes: number; /** Extra XP from answering right many times in a row. */ combo?: number };
export type Reward = { xp: number; gems: number; streakUp: boolean; frozen: number; combo: number; goalReached: boolean; levelUp: number | null };

/** The account level of a total XP: 100 XP for level 2, 300 for level 3, 600 for level 4... */
export const levelStart = (level: number) => 50 * level * (level - 1);
export function accountLevel(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  while (levelStart(level + 1) <= xp) level++;
  return { level, into: xp - levelStart(level), need: levelStart(level + 1) - levelStart(level) };
}

/** Gems for the account levels passed by earning `xp` on top of `before`. */
const levelGems = (before: number, xp: number) => LEVEL_BONUS * (accountLevel(before + xp).level - accountLevel(before).level);

const keepLast = (list: string[], add: string[], n = 60) => [...new Set([...list, ...add])].sort().slice(-n);

/** A lesson of the course is finished: XP, gems, the streak, quests and the league all move. */
export function completeLesson(p: Progress, r: Result & { course: string; lessonIndex: number }, now: number): { p: Progress; reward: Reward } {
  const day = dayOf(now);
  const mult = doubleActive(p, now) ? 2 : 1;
  const combo = (r.combo ?? 0) * mult;
  const xp = r.total * XP_PER_QUESTION * mult + combo;
  const perfect = r.mistakes === 0;
  let gems = 5 + (perfect ? 5 : 0);

  let { streak, freezes, daysLearned } = p;
  let streakUp = false;
  let frozen = 0;
  const covered: string[] = [];
  if (p.lastDay !== day) {
    daysLearned++;
    streakUp = true;
    if (!p.lastDay) streak = 1;
    else {
      const gap = daysBetween(p.lastDay, day);
      if (gap === 1) streak++;
      else if (p.brokenAfter !== p.lastDay && freezes >= gap - 1) {
        freezes -= gap - 1;
        frozen = gap - 1;
        for (let k = 1; k < gap; k++) covered.push(dayOf(utc(p.lastDay) + k * 86400000 + 12 * 3600000));
        streak++;
      } else streak = 1;
    }
  }
  const dailyXp = p.daily.xp + xp;
  const goalReached = !p.daily.goalDone && dailyXp >= dailyGoalXp(p);
  if (goalReached) gems += GOAL_BONUS;
  const before = accountLevel(p.xp).level;
  const after = accountLevel(p.xp + xp).level;
  const levelUp = after > before ? after : null;
  if (levelUp) gems += LEVEL_BONUS * (after - before);

  const next: Progress = {
    ...p, streak, freezes, daysLearned, lastDay: day, longest: Math.max(p.longest, streak),
    days: keepLast(p.days, [day]), frozenDays: keepLast(p.frozenDays, covered),
    xp: p.xp + xp, gems: p.gems + gems,
    completed: { ...p.completed, [r.course]: Math.max(p.completed[r.course] ?? 0, r.lessonIndex + 1) },
    lessonsDone: p.lessonsDone + 1, perfectLessons: p.perfectLessons + (perfect ? 1 : 0),
    daily: { ...p.daily, xp: dailyXp, lessons: p.daily.lessons + 1, perfect: p.daily.perfect + Math.max(0, r.total - r.mistakes), goalDone: p.daily.goalDone || goalReached },
    month: { ...p.month, lessons: p.month.lessons + 1 },
    week: { ...p.week, xp: p.week.xp + xp },
  };
  return { p: next, reward: { xp, gems, streakUp, frozen, combo, goalReached, levelUp } };
}

/** Lessons of a course finished so far. */
export const completedIn = (p: Progress, course: string) => p.completed[course] ?? 0;
export const selectCourse = (p: Progress, course: string): Progress => ({ ...p, course });
export const setLevel = (p: Progress, course: string, level: Level): Progress => ({ ...p, levels: { ...p.levels, [course]: level } });
/** The placement quiz: how many of its questions were right decides the level. */
export function levelFromScore(correct: number, total: number): Level {
  const share = total ? correct / total : 0;
  return share >= 0.8 ? "builder" : share >= 0.4 ? "some" : "new";
}

/** Practice: a little XP and hearts back, no streak. */
export function completePractice(p: Progress, solved: number, now: number): { p: Progress; hearts: number } {
  const hearts = Math.max(1, Math.floor(solved / 3));
  const xp = solved * 5 * (doubleActive(p, now) ? 2 : 1);
  p = { ...p, gems: p.gems + levelGems(p.xp, xp) };
  const next = addHearts({ ...p, xp: p.xp + xp, daily: { ...p.daily, xp: p.daily.xp + xp }, week: { ...p.week, xp: p.week.xp + xp } }, hearts);
  return { p: next, hearts: Math.min(hearts, MAX_HEARTS - p.hearts) };
}

export const mistakeId = (key: string, i: number) => `${key}#${i}`;
export const addMistake = (p: Progress, id: string): Progress =>
  p.mistakes.includes(id) ? p : { ...p, mistakes: [...p.mistakes, id].slice(-40) };
export const removeMistake = (p: Progress, id: string): Progress => (p.mistakes.includes(id) ? { ...p, mistakes: p.mistakes.filter((m) => m !== id) } : p);

/* ------------------------------------------------------------------ shop */

export type BuyResult = { p: Progress; ok: boolean; reason?: "gems" | "full" | "max" };
export function buy(p: Progress, item: ShopItem, now: number): BuyResult {
  const price = SHOP[item].price;
  if (p.gems < price) return { p, ok: false, reason: "gems" };
  if (item === "hearts" && p.hearts >= MAX_HEARTS) return { p, ok: false, reason: "full" };
  if (item === "freeze" && p.freezes >= MAX_FREEZES) return { p, ok: false, reason: "max" };
  const paid = { ...p, gems: p.gems - price };
  if (item === "hearts") return { p: { ...paid, hearts: MAX_HEARTS, heartsAt: 0 }, ok: true };
  if (item === "freeze") {
    // days that were already missed stay missed: only the freezes owned back then could cover them
    const late = p.lastDay !== "" && daysBetween(p.lastDay, dayOf(now)) - 1 > p.freezes;
    return { p: { ...paid, freezes: p.freezes + 1, brokenAfter: late ? p.lastDay : p.brokenAfter }, ok: true };
  }
  return { p: { ...paid, doubleUntil: Math.max(now, p.doubleUntil) + DOUBLE_XP_MS }, ok: true };
}

/* ------------------------------------------------------------------ quests */

export type Quest = { id: string; icon: string; goal: number; value: number; reward: number; claimed: boolean };
export function dailyQuests(p: Progress): Quest[] {
  const goal = DAILY_XP_GOAL[p.settings.goal] ?? 30;
  const mk = (id: string, icon: string, g: number, v: number, reward: number): Quest => ({ id, icon, goal: g, value: Math.min(g, v), reward, claimed: p.daily.claimed.includes(id) });
  return [mk("xp", "xp-bolt", goal, p.daily.xp, 10), mk("streak", "fire-burning", 1, p.daily.lessons, 10), mk("perfect", "target", 3, p.daily.perfect, 15)];
}
export const questDone = (q: Quest) => q.value >= q.goal;
export function claimQuest(p: Progress, id: string): Progress {
  const q = dailyQuests(p).find((x) => x.id === id);
  if (!q || !questDone(q) || q.claimed) return p;
  return { ...p, gems: p.gems + q.reward, daily: { ...p.daily, claimed: [...p.daily.claimed, id] } };
}
export function claimMonthly(p: Progress): Progress {
  if (p.month.claimed || p.month.lessons < MONTHLY_GOAL) return p;
  return { ...p, gems: p.gems + MONTHLY_REWARD, month: { ...p.month, claimed: true } };
}

/* ------------------------------------------------------------------ league (rivals are bots until real players exist) */

const PRE = ["null", "bug", "css", "div", "git", "tab", "byte", "pixel", "stack", "loop"];
const SUF = ["hero", "slayer", "witch", "panda", "lord", "ninja"];
function rng(seed: string) {
  let s = 2166136261;
  for (let i = 0; i < seed.length; i++) s = Math.imul(s ^ seed.charCodeAt(i), 16777619);
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0), s / 4294967296);
}
export type Rival = { name: string; xp: number };
/** 29 rivals for a week. `progress` is how far through the week we are (0..1). */
export function rivals(start: string, progress: number): Rival[] {
  const r = rng(start);
  const names = new Set<string>();
  while (names.size < 29) names.add(PRE[Math.floor(r() * PRE.length)] + "_" + SUF[Math.floor(r() * SUF.length)]);
  return [...names].map((name) => ({ name, xp: Math.floor((60 + r() * 520) * Math.max(0.05, progress)) }));
}
function rankIn(start: string, xp: number, progress: number) {
  return 1 + rivals(start, progress).filter((x) => x.xp > xp).length;
}
export function weekProgress(now: number): number {
  const day = dayOf(now);
  return Math.min(1, (daysBetween(weekStart(day), day) + 1) / 7);
}
export function standings(p: Progress, now: number) {
  const list = [...rivals(p.week.start, weekProgress(now)), { name: "", xp: p.week.xp, you: true }] as (Rival & { you?: boolean })[];
  list.sort((a, b) => b.xp - a.xp || (a.you ? -1 : 1));
  return list.map((x, i) => ({ ...x, rank: i + 1 }));
}

/* ------------------------------------------------------------------ streak: week, lost, repair, chests, speed round */

export type DayState = "done" | "frozen" | "missed" | "today" | "future";
/** The seven days (Monday first) of the current week, for the little calendar on the streak screens. */
export function weekDays(p: Progress, now: number): { day: string; letter: string; state: DayState }[] {
  const today = dayOf(now);
  const start = utc(weekStart(today));
  return Array.from({ length: 7 }, (_, i) => {
    const day = dayOf(start + i * 86400000 + 12 * 3600000);
    const first = p.days[0] ?? today; // days before the first lesson are not "missed"
    const state: DayState = p.days.includes(day) ? "done" : p.frozenDays.includes(day) ? "frozen" : day === today ? "today" : day > today || day < first ? "future" : "missed";
    return { day, letter: "MTWTFSS"[i], state };
  });
}

/** A streak that ran out: more days were missed than freezes could cover. */
export function streakLost(p: Progress, now: number): number {
  return p.streak > 0 && p.lastDay !== "" && displayStreak(p, now) === 0 ? p.streak : 0;
}
export const repairCost = (days: number) => Math.min(500, 50 + 40 * days);
export function repairStreak(p: Progress, now: number): BuyResult {
  const days = streakLost(p, now);
  if (!days) return { p, ok: false };
  const cost = repairCost(days);
  if (p.gems < cost) return { p, ok: false, reason: "gems" };
  return { p: { ...p, gems: p.gems - cost, lastDay: dayOf(now - 86400000) }, ok: true };
}
export const resetStreak = (p: Progress): Progress => ({ ...p, streak: 0 });

export const unitComplete = (p: Progress, course: string, lessons: number) => (p.completed[course] ?? 0) >= lessons && !p.chests.includes(course);
export const claimChest = (p: Progress, course: string): Progress => (p.chests.includes(course) ? p : { ...p, gems: p.gems + CHEST_GEMS, chests: [...p.chests, course] });

/** A speed round is over: XP and a few gems, and the best score is kept. */
export function completeSpeed(p: Progress, correct: number, now: number): { p: Progress; xp: number; gems: number; record: boolean } {
  const xp = correct * 3 * (doubleActive(p, now) ? 2 : 1);
  const gems = Math.floor(correct / 5) + levelGems(p.xp, xp);
  const record = correct > p.bestSpeed;
  return {
    p: { ...p, xp: p.xp + xp, gems: p.gems + gems, bestSpeed: Math.max(p.bestSpeed, correct), daily: { ...p.daily, xp: p.daily.xp + xp }, week: { ...p.week, xp: p.week.xp + xp } },
    xp, gems, record,
  };
}

/* ------------------------------------------------------------------ achievements (derived from the numbers, nothing extra is stored) */

export type Achievement = { id: string; icon: string; done: boolean };
export function achievements(p: Progress): Achievement[] {
  return [
    { id: "first", icon: "medal-bronze", done: p.lessonsDone >= 1 },
    { id: "perfect", icon: "medal-silver", done: p.perfectLessons >= 1 },
    { id: "streak3", icon: "medal-gold", done: p.longest >= 3 },
    { id: "lessons10", icon: "trophy", done: p.lessonsDone >= 10 },
    { id: "xp500", icon: "xp-star", done: p.xp >= 500 },
    { id: "gold", icon: "crown", done: p.league >= 2 },
  ];
}
