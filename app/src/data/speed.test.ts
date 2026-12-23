// A speed round never asks the same question twice: run with `node --experimental-strip-types src/data/speed.test.ts`.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// the app imports its modules without ".ts"; Node needs it
registerHooks({
  resolve: (specifier, context, next) => next(/^\.\/[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { speedPool } = await import("./speed.ts");

const questions = speedPool().map((q) => q.q.en);
assert.equal(new Set(questions).size, questions.length, "a question is in the pool twice");
assert.ok(questions.length >= 20, `only ${questions.length} questions for a round of 20`);
console.log(`speed pool: ${questions.length} questions, all different`);
