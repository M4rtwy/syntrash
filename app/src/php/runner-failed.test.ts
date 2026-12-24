// When the worker says PHP did not load, the run ends right away instead of waiting out the 60 s time limit.
// Run with: node --experimental-strip-types src/php/runner-failed.test.ts
import assert from "node:assert/strict";

let loads = false;
class FakeWorker {
  listeners: ((e: { data: unknown }) => void)[] = [];
  onmessage: ((e: { data: unknown }) => void) | null = null;
  constructor() {
    const type = loads ? "ready" : "failed";
    setTimeout(() => this.listeners.forEach((f) => f({ data: { type } })), 5);
  }
  addEventListener(type: string, f: (e: { data: unknown }) => void) { if (type === "message") this.listeners.push(f); }
  removeEventListener() {}
  postMessage(m: { id: number }) { setTimeout(() => this.onmessage?.({ data: { type: "result", id: m.id, output: "hi" } }), 5); }
  terminate() {}
}
Object.assign(globalThis, { Worker: FakeWorker, window: globalThis });

const { runPhp } = await import("./runner.ts");
const soon = <T>(job: Promise<T>) =>
  Promise.race([job, new Promise<never>((_, no) => setTimeout(() => no(new Error("still waiting")), 1000).unref())]);

assert.equal((await soon(runPhp("<?php echo 'hi';"))).failed, true);
loads = true; // the next run tries again with a new worker
assert.equal((await soon(runPhp("<?php echo 'hi';"))).output, "hi");

console.log("php load failure: all checks passed");
process.exit(0);
