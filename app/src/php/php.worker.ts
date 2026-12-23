// PHP running in a Web Worker: a PHP script that never ends cannot freeze the page, because the page can just end this worker.
import { PhpWebBase } from "php-wasm/PhpWebBase";

class Php84 extends PhpWebBase {
  constructor() {
    super(import("php-wasm/php8.4-web.mjs"), { version: "8.4" });
  }
}

const scope = self as unknown as Record<string, unknown>;

const MAX_OUTPUT = 20000;
let out = "";
const take = (e: Event) => {
  if (out.length >= MAX_OUTPUT) return; // a loop that keeps printing must not fill the memory until the time limit ends it
  const d = (e as CustomEvent).detail;
  out += Array.isArray(d) ? d.join("") : String(d);
};

function load() {
  // The engine is the browser build, which looks for a page (document, window) when it starts. A worker has none, so give it empty ones;
  // nothing here draws anything, the engine only prints text.
  scope.window ??= self;
  scope.document ??= {
    addEventListener() {},
    removeEventListener() {},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    currentScript: null,
    body: null,
  };

  const php = new Php84();
  php.addEventListener("output", take);
  php.addEventListener("error", take);
  const ready = (php as unknown as { binary: Promise<unknown> }).binary.then(() => {
    // the engine has started: take the stand-ins away again, so nothing else in the worker mistakes it for a page
    delete scope.document;
    delete scope.window;
  });
  return { php, ready };
}

let engine = load();

const tell = (m: unknown) => (self as unknown as Worker).postMessage(m);
engine.ready.then(
  () => tell({ type: "ready" }),
  (err: unknown) => tell({ type: "failed", error: String((err as Error)?.stack ?? err) }),
);

self.onmessage = async (ev: MessageEvent<{ id: number; code: string }>) => {
  const { php, ready } = engine;
  out = "";
  try {
    await ready;
    await php.run(ev.data.code);
    // end the request right away: destructors and shutdown functions print into this run, and the next one starts clean,
    // with no variables, functions or a finished exit() left over
    await php.refresh();
    php.flush();
  } catch (err) {
    out += `\n${String(err)}`;
    // an error that gets this far (PHP out of memory) leaves the engine dead: the next run gets a new one
    php.removeEventListener("output", take);
    php.removeEventListener("error", take);
    engine = load();
    engine.ready.catch(() => {}); // a failed start is reported by the run that waits for it
  }
  tell({ type: "result", id: ev.data.id, output: out.slice(0, MAX_OUTPUT) });
};
