// Runs PHP code in a worker (see php.worker.ts). The engine (about 13 MB) is only fetched when a PHP exercise is opened.
// stop() ends the worker and settles whatever still waits for it.
type Worker_ = { worker: Worker; ready: Promise<void>; stop: () => void; abandon?: () => void };

let current: Worker_ | null = null;
let chain: Promise<unknown> = Promise.resolve();
let nextId = 1;

function start(): Worker_ {
  const worker = new Worker(new URL("./php.worker.ts", import.meta.url), { type: "module" });
  let stop = () => worker.terminate();
  const ready = new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(() => reject(new Error("PHP did not load")), 60000);
    stop = () => {
      window.clearTimeout(t);
      worker.terminate();
      reject(new Error("PHP stopped"));
    };
    const on = (e: MessageEvent) => {
      if (e.data?.type === "ready") {
        window.clearTimeout(t);
        worker.removeEventListener("message", on);
        resolve();
      }
    };
    worker.addEventListener("message", on);
    worker.addEventListener("error", () => reject(new Error("PHP worker failed")), { once: true });
  });
  ready.catch(() => {}); // nobody may be waiting when it is stopped
  return { worker, ready, stop };
}

export type PhpResult = { output: string; timedOut: boolean; failed: boolean };

/** Runs a PHP script. One at a time; a script that runs longer than `limitMs` is stopped. */
export function runPhp(code: string, limitMs = 4000): Promise<PhpResult> {
  const job = chain.then(async (): Promise<PhpResult> => {
    try {
      current ??= start();
      await current.ready;
    } catch {
      current?.worker.terminate();
      current = null;
      return { output: "", timedOut: false, failed: true };
    }
    const { worker } = current;
    const id = nextId++;
    return new Promise<PhpResult>((resolve) => {
      const timer = window.setTimeout(() => {
        worker.terminate(); // a script that never ends: stop the worker, the next run starts a fresh one
        current = null;
        resolve({ output: "", timedOut: true, failed: false });
      }, limitMs);
      current!.abandon = () => {
        window.clearTimeout(timer);
        resolve({ output: "", timedOut: false, failed: true });
      };
      worker.onmessage = (e: MessageEvent) => {
        if (e.data?.type === "result" && e.data.id === id) {
          window.clearTimeout(timer);
          resolve({ output: e.data.output as string, timedOut: false, failed: false });
        }
      };
      worker.postMessage({ id, code });
    });
  });
  chain = job.catch(() => undefined);
  return job;
}

/** Stops the worker (when leaving the page); the next run starts a fresh one. */
export function stopPhp() {
  current?.abandon?.();
  current?.stop();
  current = null;
}
