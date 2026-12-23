declare module "php-wasm/PhpWebBase" {
  export class PhpWebBase extends EventTarget {
    constructor(runtime: Promise<unknown>, args?: Record<string, unknown>);
    run(code: string): Promise<unknown>;
    /** Emits output that is still buffered (text without a closing newline). */
    flush(): void;
    /** Ends the current PHP request and starts a new one. */
    refresh(): Promise<unknown>;
  }
}
declare module "php-wasm/php8.4-web.mjs";
