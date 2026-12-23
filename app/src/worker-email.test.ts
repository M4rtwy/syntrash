// The waitlist API refuses an e-mail that is too long in bytes: the KV store limits a key to 512 bytes, not characters.
// Run with: node --experimental-strip-types src/worker-email.test.ts
import assert from "node:assert/strict";
// @ts-expect-error plain JavaScript, deployed as it is
import worker from "../public/_worker.js";

const bytes = (s: string) => new TextEncoder().encode(s).length;
const saved = new Map<string, string>();
// like Cloudflare KV, which throws on a key over 512 bytes
const check = (k: string) => { if (bytes(k) > 512) throw new Error("414 UTF-8 encoded length exceeds key length limit of 512"); };
const env = {
  WAITLIST: {
    get: async (k: string) => (check(k), saved.get(k)),
    put: async (k: string, v: string) => (check(k), void saved.set(k, v)),
  },
};
const post = (email: string) => worker.fetch(new Request("https://x/api/subscribe", { method: "POST", body: JSON.stringify({ email }) }), env);

assert.equal((await post(`${"€".repeat(200)}@example.com`)).status, 400); // 212 characters, 612 bytes
assert.equal((await post(`${"a".repeat(243)}@example.com`)).status, 400); // 255 bytes
assert.equal((await post(`${"a".repeat(242)}@example.com`)).status, 200); // 254 bytes
assert.equal((await post("zażółć@example.pl")).status, 200);
assert.equal(saved.size, 2);
console.log("waitlist e-mail length: all checks passed");
