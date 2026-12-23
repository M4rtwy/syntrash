// Each PHP run must start clean: the exercise re-runs the script after every pause in typing, even after one that crashed the engine.
// Run with: node --experimental-strip-types src/php/php.worker.test.ts
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// The worker uses the browser build of PHP. Here it gets the Node build of the same engine instead.
const node = new URL("../../node_modules/php-wasm/PhpNode.mjs", import.meta.url).href;
const stub = (source: string) => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "php-wasm/PhpWebBase")
      return stub(`import { PhpNode } from "${node}";
        export class PhpWebBase extends PhpNode {
          constructor(_web, args) { super(args); }
          // Like the real engine after running out of memory (without using gigabytes here): run() fails once, then prints nothing for good.
          run(code) {
            if (this.dead) return Promise.resolve();
            if (!code.includes("OUT_OF_MEMORY")) return super.run(code);
            this.dead = true;
            return Promise.reject(new Error("Program terminated with exit(1)"));
          }
        }`);
    if (specifier === "php-wasm/php8.4-web.mjs") return stub("export default null;");
    return next(specifier, context);
  },
});

type Message = { type: string; id?: number; output?: string };
let answer: (m: Message) => void = () => {};
const next = () => new Promise<Message>((resolve) => (answer = resolve));
const scope = { postMessage: (m: Message) => answer(m), onmessage: null as null | ((e: { data: unknown }) => unknown) };
Object.defineProperty(globalThis, "self", { value: scope, configurable: true });

const ready = next();
await import("./php.worker.ts");
assert.equal((await ready).type, "ready");

let id = 0;
async function run(code: string): Promise<string> {
  const result = next();
  await scope.onmessage!({ data: { id: ++id, code } });
  return (await result).output!.trim();
}

assert.equal(await run('<?php $name = "Panda"; echo "Hi, $name!";'), "Hi, Panda!");
assert.match(await run('<?php echo "Hi, $name!";'), /Undefined variable/); // the variable is not remembered

const fn = '<?php function hi() { echo "x"; } hi();';
assert.equal(await run(fn), "x");
assert.equal(await run(fn), "x"); // no "Cannot redeclare function"

assert.equal(await run('<?php echo "bye"; exit();'), "bye");
assert.equal(await run('<?php echo "still here";'), "still here");

assert.equal((await run('<?php for ($i = 0; $i < 5000; $i++) echo "0123456789";')).length, 20000);

// destructors, shutdown functions and unclosed output buffers belong to the run that made them
assert.equal(await run('<?php class A { function __destruct() { echo "Bye"; } } $a = new A; echo "Hi ";'), "Hi Bye");
assert.equal(await run('<?php register_shutdown_function(function () { echo "Bye"; }); echo "Hi ";'), "Hi Bye");
assert.equal(await run('<?php ob_start(); echo "buffered";'), "buffered");
assert.equal(await run('<?php echo "ok";'), "ok");

// a script that crashes the engine does not break the runs after it
assert.match(await run("<?php // OUT_OF_MEMORY"), /exit\(1\)/);
assert.equal(await run('<?php echo "back";'), "back");
assert.match(await run("<?php // OUT_OF_MEMORY"), /exit\(1\)/);
assert.equal(await run('<?php echo "back again";'), "back again");

console.log("php worker: all checks passed");
process.exit(0);
