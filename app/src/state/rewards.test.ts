// What may and may not be earned or bought back: run with `node --experimental-strip-types src/state/rewards.test.ts`.
import assert from "node:assert/strict";
import * as g from "./game.ts";

const at = (day: number) => new Date(2026, 11, day, 10).getTime();
const lesson = (p: g.Progress, day: number) => g.completeLesson(p, { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, at(day));
const freeze = (p: g.Progress, day: number) => {
  const r = g.buy(p, "freeze", at(day));
  assert.ok(r.ok);
  return r.p;
};
// a 20 day streak, last lesson on the 22nd
const base = { ...g.defaults(at(22)), streak: 20, lastDay: "2026-12-22", gems: 1000 };

// a freeze bought after the streak was lost does not bring it back
for (const [owned, today] of [[0, 24], [1, 25], [0, 29]]) {
  const lost = { ...base, freezes: owned };
  assert.equal(g.streakLost(lost, at(today)), 20);
  let p = freeze(lost, today);
  if (p.freezes < g.MAX_FREEZES) p = freeze(p, today);
  assert.equal(g.streakLost(p, at(today)), 20, `owned ${owned}, today ${today}`);
  assert.equal(g.displayStreak(p, at(today)), 0);
  const next = lesson(p, today);
  assert.equal(next.p.streak, 1);
  assert.equal(next.p.freezes, p.freezes); // nothing was covered, so nothing is used up
  assert.equal(next.reward.frozen, 0);
}
// the new freeze works from the next streak on
const restarted = lesson(freeze(base, 24), 24).p;
assert.equal(lesson(restarted, 26).p.streak, 2);
// and after a paid repair
const repaired = g.repairStreak(freeze(base, 24), at(24));
assert.ok(repaired.ok);
assert.equal(g.displayStreak(repaired.p, at(24)), 20);
assert.equal(lesson(repaired.p, 25).p.streak, 21); // the 24th is covered by the freeze
// "start a new streak", then a freeze: it is not spent on days missed before it was bought
assert.equal(lesson(freeze(g.resetStreak(base), 24), 24).p.freezes, 1);
// bought in time, it counts: before any day was missed, or while the owned ones still cover the gap
assert.equal(lesson(freeze(base, 23), 24).p.streak, 21);
assert.equal(lesson(freeze({ ...base, freezes: 1 }, 24), 25).p.streak, 21);

// every way of earning XP pays for the level it reaches
const near = { ...g.defaults(at(22)), xp: 95 };
assert.equal(g.completePractice(near, 5, at(22)).p.gems, g.LEVEL_BONUS);
assert.equal(g.completePractice({ ...near, xp: 0 }, 5, at(22)).p.gems, 0);
const speed = g.completeSpeed(near, 4, at(22));
assert.equal(speed.gems, g.LEVEL_BONUS);
assert.equal(speed.p.gems, g.LEVEL_BONUS);
assert.equal(g.completeSpeed(near, 1, at(22)).gems, 0); // 98 XP: not there yet

console.log("reward rules: all checks passed");
