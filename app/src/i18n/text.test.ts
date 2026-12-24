// "1 dni" and "1 freezes" are wrong. Run with: node --experimental-strip-types src/i18n/text.test.ts
import assert from "node:assert/strict";
import { en } from "./en.ts";
import { pl } from "./pl.ts";
import { format } from "./text.ts";

const say = (dict: Record<string, string>, key: string, vars: Record<string, number>) => format(dict, en, key, vars);

assert.equal(say(pl, "streak.title", { n: 1 }), "Dzień 1 serii!");
assert.equal(say(pl, "streak.title", { n: 2 }), "Seria: 2 dni!");
assert.equal(say(pl, "lesson.streakUp", { n: 1 }), "Dzień 1 serii!");
assert.equal(say(pl, "streak.lostTitle", { n: 1 }), "Straciłeś serię: dzień 1");
assert.match(say(pl, "streak.riskText", { h: 3, n: 1 }), /dzień 1 serii/);
assert.match(say(pl, "streak.frozenSub", { n: 1 }), /dzień 1 twojej serii/);
assert.equal(say(en, "streak.freezesLeft", { n: 1 }), "1 freeze left in your inventory");
assert.equal(say(en, "streak.freezesLeft", { n: 0 }), "0 freezes left in your inventory");
assert.doesNotMatch(say(en, "practice.mistakesText", { n: 1 }), /1 questions/);
assert.doesNotMatch(say(en, "streak.riskText", { h: 1, n: 4 }), /1 hours/);

// every second form belongs to a text that exists, in both languages
for (const dict of [en, pl] as Record<string, string>[]) {
  for (const key of Object.keys(dict).filter((k) => k.endsWith(".one"))) assert.ok(dict[key.slice(0, -4)], key);
}
console.log("texts: all checks passed");
