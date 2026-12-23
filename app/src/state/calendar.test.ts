// Time zones and daylight saving time: run with `node --experimental-strip-types src/state/calendar.test.ts`.
import assert from "node:assert/strict";
import * as g from "./game.ts";

const zone = (z: string) => (process.env.TZ = z);
const lesson = (p: g.Progress, now: number) => g.completeLesson(g.normalize(p, now), { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, now).p;
const claimAll = (p: g.Progress) => g.dailyQuests(p).reduce((s, q) => g.claimQuest(s, q.id), p);

// one instant, three calendars: switching time zone does not start the quests or the daily goal again
zone("Etc/GMT-14");
const t = Date.UTC(2027, 0, 13, 10, 30); // already the 14th in UTC+14, still the 12th in UTC-12
let p = claimAll(lesson(g.defaults(t), t));
const earned = p.daily;
for (const z of ["Etc/GMT+12", "UTC", "Etc/GMT-14"]) {
  zone(z);
  p = g.normalize(p, t);
  assert.deepEqual(p.daily, earned, z);
}
// the calendar moving on still starts a new day
assert.equal(g.normalize(p, t + 86400000).daily.lessons, 0);
// a clock that was far ahead does not keep its day until that date
assert.equal(g.normalize(p, t - 30 * 86400000).daily.lessons, 0);

// back over a Monday or a month's end: the league, the week's XP and the month's lessons stay
zone("UTC");
for (const monday of [Date.UTC(2027, 0, 11, 0, 30), Date.UTC(2027, 1, 1, 0, 30)]) {
  const m = lesson({ ...g.defaults(monday), league: 2 }, monday);
  const back = g.normalize(m, monday - 3600e3);
  assert.deepEqual([back.league, back.leagueResult, back.week, back.month], [m.league, m.leagueResult, m.week, m.month]);
  // the rivals are as far into that week as on its first day
  assert.deepEqual(g.standings(back, monday - 3600e3), g.standings(m, monday));
}

// repair just after midnight following the spring-forward night: yesterday, not the day before
for (const [z, iso] of [["Europe/Warsaw", "2027-03-29T00:30:00+02:00"], ["America/New_York", "2027-03-15T00:30:00-04:00"]]) {
  zone(z);
  const now = Date.parse(iso);
  const r = g.repairStreak({ ...g.defaults(now), streak: 10, lastDay: "2027-03-01", gems: 1000 }, now);
  assert.ok(r.ok, z);
  assert.equal(g.streakLost(r.p, now), 0, z);
  assert.equal(g.repairStreak(r.p, now).ok, false, z);
}

// far east: the week row and the frozen days are the days they stand for
for (const z of ["Europe/Warsaw", "Pacific/Auckland", "Etc/GMT-14", "Etc/GMT+12"]) {
  zone(z);
  const at = (day: number) => new Date(2027, 0, day, 10).getTime();
  let q = lesson({ ...g.defaults(at(11)), freezes: 1 }, at(11));
  q = lesson(q, at(13));
  assert.deepEqual(q.frozenDays, ["2027-01-12"], z);
  assert.deepEqual(g.weekDays(q, at(13)).map((d) => d.day.slice(8) + " " + d.state), ["11 done", "12 frozen", "13 done", "14 future", "15 future", "16 future", "17 future"], z);
}
console.log("calendar edges: all checks passed");
