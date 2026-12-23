import assert from "node:assert/strict";
import * as g from "./game.ts";

const T = (s: string) => new Date(s).getTime(); // local time
const day1 = T("2026-12-14T10:00:00"); // a Monday
let p = g.defaults(day1);
assert.equal(p.hearts, 5);

// first lesson: streak 1, gems and xp
let r = g.completeLesson(p, { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, day1);
assert.equal(r.p.streak, 1); assert.equal(r.reward.xp, 30); assert.equal(r.reward.gems, 5 + 5 + g.GOAL_BONUS); // perfect lesson, and the first 30 XP reach the default daily goal
assert.equal(g.completedIn(r.p, "html"), 1); assert.equal(g.completedIn(r.p, "css"), 0);
// a second lesson the same day does not move the streak
let r2 = g.completeLesson(r.p, { total: 3, mistakes: 1, course: "html", lessonIndex: 1 }, day1 + 3600e3);
assert.equal(r2.p.streak, 1); assert.equal(r2.p.daysLearned, 1); assert.equal(r2.reward.gems, 5);
// next day: streak 2
const day2 = T("2026-12-15T09:00:00");
let r3 = g.completeLesson(r2.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 2 }, day2);
assert.equal(r3.p.streak, 2);
// a missed day without a freeze: streak resets to 1; the shown streak is already 0
const day4 = T("2026-12-17T09:00:00");
assert.equal(g.displayStreak(r3.p, day4), 0);
assert.equal(g.completeLesson(r3.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 3 }, day4).p.streak, 1);
// with a freeze the streak survives one missed day
let rich = { ...r3.p, gems: 500 };
const bought = g.buy(rich, "freeze", day2); assert.ok(bought.ok); assert.equal(bought.p.gems, 300);
assert.equal(g.displayStreak(bought.p, day4), 2);
const saved = g.completeLesson(bought.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 3 }, day4);
assert.equal(saved.p.streak, 3); assert.equal(saved.p.freezes, 0);
// at risk
assert.ok(g.streakAtRisk(r3.p, T("2026-12-16T09:00:00")));
assert.ok(!g.streakAtRisk(r3.p, day2));

// hearts: lose one, it comes back after 30 minutes
let h = g.loseHeart(p, day1); assert.equal(h.hearts, 4); assert.equal(h.heartsAt, day1);
assert.equal(g.normalize(h, day1 + 29 * 60e3).hearts, 4);
assert.equal(g.normalize(h, day1 + 31 * 60e3).hearts, 5);
assert.equal(g.normalize(g.loseHeart(g.loseHeart(p, day1), day1), day1 + 95 * 60e3).hearts, 5);
assert.equal(g.heartsNextIn(h, day1 + 10 * 60e3), 20 * 60e3);
// refill needs gems and room
assert.equal(g.buy(h, "hearts", day1).reason, "gems");
assert.equal(g.buy({ ...p, gems: 999 }, "hearts", day1).reason, "full");
assert.equal(g.buy({ ...h, gems: 999 }, "hearts", day1).p.hearts, 5);
// double xp
const dx = g.buy({ ...p, gems: 100 }, "double", day1); assert.ok(dx.ok);
assert.equal(g.completeLesson(dx.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, day1 + 60e3).reward.xp, 60);
assert.equal(g.completeLesson(dx.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, day1 + 16 * 60e3).reward.xp, 30);
// freezes are capped
assert.equal(g.buy({ ...p, gems: 999, freezes: 2 }, "freeze", day1).reason, "max");

// quests reset on a new day and pay out once
let q = g.completeLesson(p, { total: 4, mistakes: 0, course: "html", lessonIndex: 0 }, day1).p; // 40 xp, 4 perfect, 1 lesson
assert.deepEqual(g.dailyQuests(q).map(g.questDone), [true, true, true]);
let c = g.claimQuest(q, "xp"); assert.equal(c.gems, q.gems + 10); assert.equal(g.claimQuest(c, "xp").gems, c.gems);
assert.deepEqual(g.dailyQuests(g.normalize(q, day2)).map((x) => x.value), [0, 0, 0]);
// monthly quest
assert.equal(g.claimMonthly(q).gems, q.gems);
assert.equal(g.claimMonthly({ ...q, month: { ...q.month, lessons: 30 } }).gems, q.gems + 100);

// league: 29 rivals, stable for a week, you are ranked among them
const st = g.standings(q, day1 + 3 * 86400e3); assert.equal(st.length, 30); assert.equal(st.filter((x) => x.you).length, 1);
assert.deepEqual(g.rivals("2026-12-14", 0.5), g.rivals("2026-12-14", 0.5));
// a new week promotes a player who earned a lot, and leaves an idle one alone
let big = { ...p, week: { start: "2026-12-14", xp: 9999 } };
assert.equal(g.normalize(big, T("2026-12-22T10:00:00")).league, 1);
assert.equal(g.normalize({ ...p, week: { start: "2026-12-14", xp: 0 } }, T("2026-12-22T10:00:00")).league, 0);
assert.equal(g.weekStart("2026-12-20"), "2026-12-14"); // Sunday belongs to the week of Monday the 14th

// mistakes and practice
let m = g.addMistake(p, g.mistakeId("a", 1)); assert.deepEqual(g.removeMistake(g.addMistake(m, "a#1"), "a#1").mistakes, []);
const pr = g.completePractice(g.loseHeart(g.loseHeart(p, day1), day1), 6, day1); assert.equal(pr.p.hearts, 5);
// courses and levels
assert.equal(g.selectCourse(p, "css").course, "css");
assert.equal(g.setLevel(p, "css", "some").levels.css, "some");
assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => g.levelFromScore(n, 5)), ["new", "new", "some", "some", "builder", "builder"]);
// account levels
assert.deepEqual(g.accountLevel(0), { level: 1, into: 0, need: 100 });
assert.equal(g.accountLevel(99).level, 1); assert.equal(g.accountLevel(100).level, 2); assert.equal(g.accountLevel(300).level, 3);
let lv = g.completeLesson({ ...p, xp: 90 }, { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, day1);
assert.equal(lv.reward.levelUp, 2); assert.ok(lv.reward.gems >= 10 + g.LEVEL_BONUS);
// combo adds XP; the daily goal pays once
let cb = g.completeLesson(p, { total: 4, mistakes: 0, combo: 4, course: "html", lessonIndex: 0 }, day1);
assert.equal(cb.reward.xp, 44); assert.ok(cb.reward.goalReached); assert.equal(cb.p.gems, 5 + 5 + g.GOAL_BONUS);
let again = g.completeLesson(cb.p, { total: 4, mistakes: 0, course: "html", lessonIndex: 0 }, day1 + 1000);
assert.ok(!again.reward.goalReached);
// calendar: days practiced and frozen days are remembered
assert.ok(r3.p.days.includes("2026-12-14") && r3.p.days.includes("2026-12-15"));
assert.equal(saved.reward.frozen, 1); assert.deepEqual(saved.p.frozenDays, ["2026-12-16"]);
const wk = g.weekDays(saved.p, day4); assert.deepEqual(wk.map((d) => d.state), ["done", "done", "frozen", "today", "future", "future", "future"].map((x, i) => (i === 3 ? "done" : x)));
// lost streak: repair costs gems and keeps it, or the streak starts again
const lost = { ...r3.p, gems: 1000 };
assert.equal(g.streakLost(lost, day4), 2);
assert.equal(g.repairCost(2), 130); assert.equal(g.repairCost(12), 500);
const fixed = g.repairStreak(lost, day4); assert.ok(fixed.ok); assert.equal(fixed.p.gems, 870); assert.equal(g.displayStreak(fixed.p, day4), 2); assert.equal(g.streakLost(fixed.p, day4), 0);
assert.equal(g.repairStreak({ ...r3.p, gems: 5 }, day4).reason, "gems");
assert.equal(g.streakLost(g.resetStreak(lost), day4), 0);
assert.equal(g.completeLesson(g.resetStreak(lost), { total: 3, mistakes: 0, course: "html", lessonIndex: 0 }, day4).p.streak, 1);
// reward chest once per course
assert.ok(g.unitComplete(r.p, "html", 1)); assert.ok(!g.unitComplete(r.p, "css", 1));
const opened = g.claimChest(r.p, "html"); assert.equal(opened.gems, r.p.gems + g.CHEST_GEMS); assert.equal(g.claimChest(opened, "html").gems, opened.gems); assert.ok(!g.unitComplete(opened, "html", 1));
// speed round
const sp = g.completeSpeed(p, 12, day1); assert.equal(sp.xp, 36); assert.equal(sp.gems, 2); assert.ok(sp.record); assert.ok(!g.completeSpeed(sp.p, 5, day1).record);
// the calendar going back (another time zone, a corrected clock) earns nothing
const at = (day: string) => T(day + "T10:00:00");
const flew = { ...r3.p, freezes: 1 }; // last lesson on the 15th
const west = g.completeLesson(flew, { total: 3, mistakes: 0, course: "html", lessonIndex: 3 }, at("2026-12-14"));
assert.equal(west.p.streak, 2); assert.equal(west.p.freezes, 1); assert.equal(west.reward.frozen, 0); assert.ok(!west.reward.streakUp);
assert.equal(west.p.lastDay, "2026-12-15"); assert.equal(west.p.daysLearned, flew.daysLearned);
// a clock that was far ahead does not leave the streak stuck until that date
const fixedClock = g.completeLesson({ ...flew, lastDay: "2027-12-15" }, { total: 3, mistakes: 0, course: "html", lessonIndex: 3 }, at("2026-12-16"));
assert.equal(fixedClock.p.streak, 2); assert.equal(fixedClock.p.freezes, 1); assert.equal(fixedClock.p.lastDay, "2026-12-16");
assert.equal(g.completeLesson(fixedClock.p, { total: 3, mistakes: 0, course: "html", lessonIndex: 3 }, at("2026-12-17")).p.streak, 3);
console.log("game logic: all checks passed");
