// Leaving a PHP exercise must not hold up the next one.
// Run with: node --experimental-strip-types src/php/runner.test.ts
import assert from "node:assert/strict";

let answers = false; // whether a new worker reports that PHP has loaded
class FakeWorker {
  listeners: ((e: { data: unknown }) => void)[] = [];
  onmessage: ((e: { data: unknown }) => void) | null = null;
  constructor() {
    if (answers) setTimeout(() => this.listeners.forEach((f) => f({ data: { type: "ready" } })), 5);
  }
  addEventListener(type: string, f: (e: { data: unknown }) => void) { if (type === "message") this.listeners.push(f); }
  removeEventListener() {}
  postMessage(m: { id: number; code: string }) {
    if (m.code !== "endless") setTimeout(() => this.onmessage?.({ data: { type: "result", id: m.id, output: "hi" } }), 5);
  }
  terminate() {}
}
Object.assign(globalThis, { Worker: FakeWorker, window: globalThis });

const { runPhp, stopPhp } = await import("./runner.ts");
const soon = <T>(job: Promise<T>) =>
  Promise.race([job, new Promise<never>((_, no) => setTimeout(() => no(new Error("still waiting")), 1000).unref())]);

// left while PHP was still loading
const first = runPhp("<?php");
await new Promise((r) => setTimeout(r, 20));
stopPhp();
answers = true;
assert.equal((await soon(first)).failed, true);
assert.equal((await soon(runPhp("<?php echo 'hi';"))).output, "hi");

// left while a script was running
const running = runPhp("endless");
await new Promise((r) => setTimeout(r, 20));
stopPhp();
assert.equal((await soon(running)).failed, true);
assert.equal((await soon(runPhp("<?php echo 'hi';"))).output, "hi");

console.log("php runner: all checks passed");
process.exit(0);
