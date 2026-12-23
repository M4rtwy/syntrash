// The waitlist API answers odd requests with 400, not an error page.
// Run with: node --experimental-strip-types src/worker.test.ts
import assert from "node:assert/strict";
// @ts-expect-error plain JavaScript, deployed as it is
import worker from "../public/_worker.js";

const saved = new Map<string, string>();
const env = { WAITLIST: { get: async (k: string) => saved.get(k), put: async (k: string, v: string) => void saved.set(k, v) } };
const post = (body: string) => worker.fetch(new Request("https://x/api/subscribe", { method: "POST", body }), env);

for (const body of ["null", "7", '"text"', "not json"]) {
  assert.equal((await post(body)).status, 400, body);
}
assert.equal((await post('{"email":" A@Example.com "}')).status, 200);
assert.deepEqual([...saved.keys()], ["a@example.com"]);
console.log("waitlist api: all checks passed");
