// Right and wrong answers for every write-code task, checked the way the editor checks them.
// Run with: node --experimental-strip-types src/components/checks.test.ts
// HTML and CSS answers are rendered in a headless Chrome or Edge (set CHROME to pick one), PHP answers run on php-wasm.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { PhpNode } from "php-wasm/PhpNode";
import { lessonQuestions, type CodeTask } from "../data/lessons.ts";
import { runPhpChecks } from "./checks.ts";

const answers: Record<string, { right: string[]; wrong: string[] }> = {
  "lesson.html.firstTag#4": {
    right: [
      "<h1>Hello</h1>",
      "<H1>hello</H1>",
      '<h1 title="a > b" class=big>Hello, trash!</h1 >',
      "<!-- <h1> -->\n<h1>\n  <em>Hello</em>\n</h1>",
    ],
    wrong: [
      "<h1>Hello<h1>",
      "<h1>Hello",
      "<h1>Hello</h1",
      "<h1>Hello</h2>",
      "<h1>Hello</h1><h1>",
      "<h2>Hello</h2>",
      "<h1>Bye</h1>",
      "<!-- <h1>Hello</h1> -->",
    ],
  },
  "lesson.html.headings#5": {
    right: ["<h1>Trash</h1>\n<h2>More trash</h2>", "<h1>A</h1><h2>B</h2><h2>C</h2>"],
    wrong: ["<h1>A</h1>", "<h1>A</h1><h2>B", "<h1>A<h1><h2>B</h2>", "<h1>A</h1><h2>B<h2>"],
  },
  "lesson.html.paragraphs#5": {
    // the closing tag of a paragraph may be left out in HTML
    right: ["<p>One</p>\n<p>Two</p>", '<P>One</P><p class="x">Two</p>', "<p>One<p>Two"],
    wrong: ["<p>One</p>", "<p>1</p><p>2</p><p>3</p>", "<p>One</p><p>Two<p>", "<!-- <p>a</p><p>b</p> -->"],
  },
  "lesson.html.lists#5": {
    right: [
      "<ul>\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n</ul>",
      "<ul><li>1<li>2<li>3</ul>",
      '<UL class="x"><li><a href="#">1</a></li><li>2</li><li>3</li></UL>',
    ],
    wrong: [
      "<ul><li>1</li><li>2</li><li>3</li>",
      "<ul><li>1</li><li>2</li><li>3</li><ul>",
      "<ol><li>1</li><li>2</li><li>3</li></ol>",
      "<ul><li>1</li><li>2</li></ul>",
    ],
  },
  "lesson.html.links#4": {
    right: [
      '<a href="https://example.com">Syntrash</a>',
      "<a href='/x'>syntrash</a>",
      "<a href=https://example.com>Go to Syntrash</a>",
      '<p><a\n  href="#"\n>Syntrash</a></p>',
    ],
    wrong: [
      '<a href="x">Syntrash',
      '<a href="x">Syntrash<a>',
      "<a>Syntrash</a>",
      '<a href="">Syntrash</a>',
      '<a href="x">Other</a>',
    ],
  },
  "lesson.css.colors#3": {
    right: [
      "h1{color:lime}",
      "h1 {\n  color: #0f0;\n}",
      "h1 { color: #00FF00; }",
      "H1 { COLOR: LIME }",
      "body h1 { color: rgb(0, 255, 0) }",
    ],
    wrong: ["h1 { color: green; }", "p { color: lime; }", "h1 { colour: lime; }", "h1 { background: lime; }", "/* h1 { color: lime; } */"],
  },
  "lesson.php.hello#5": {
    right: [
      "<?php\necho 'Hello, trash!';",
      '<?php\nprint("Hello, trash!");\n?>',
      '<?php echo "Hello, ", "trash!\\n";',
      '<?= "Hello, trash!" ?>',
      '<?php printf("Hello, %s!", "trash");',
      '<?php\n# greet\n$url = "http://x"; echo "Hello, trash!"; // done',
    ],
    wrong: [
      "<?php\n// print Hello, trash! below\n?>Hello, trash!",
      "<?php /* echo */ ?>Hello, trash!",
      '<?php echo "Hello, trash";',
      '<?php // echo "Hello, trash!";',
    ],
  },
  "lesson.php.hello#6": {
    right: [
      "<?php\n$name = 'Panda';\necho 'Hi, ' . $name . '!';",
      '<?php $name = "Ola"; print "Hi, {$name}!\\n";',
      '<?php $name = "Panda"; printf("Hi, %s!", $name);',
      '<?php $name = "Panda"; ?>Hi, <?= $name ?>!',
      '<?php\n$name = "Panda"; // who\necho "Hi, ", $name, "!";',
    ],
    wrong: [
      "<?php $name = \"Panda\"; echo 'Hi, $name!';",
      '<?php $name = "Panda"; echo "Hi, \\$name!";',
      "<?php $name = \"Panda\"; echo 'Hi, {$name}!';",
      '<?php $name = ""; echo "Hi, $name!";',
      '<?php $name = "Panda"; echo "Hi, $nmae!";',
      '<?php echo "Hi, Panda!"; // $name = "Panda"',
    ],
  },
};

const tasks = Object.entries(lessonQuestions).flatMap(([key, list]) =>
  list.flatMap((q, i) => (q.type === "code" ? [{ id: `${key}#${i}`, q: q as CodeTask }] : [])),
);
assert.deepEqual(tasks.map((t) => t.id).sort(), Object.keys(answers).sort(), "every code task needs right and wrong answers");

type Case = { id: string; q: CodeTask; code: string; kind: "starter" | "right" | "wrong" };
const cases: Case[] = tasks.flatMap(({ id, q }) => [
  { id, q, code: q.starter, kind: "starter" as const },
  ...[q.solution, ...answers[id].right].map((code) => ({ id, q, code, kind: "right" as const })),
  ...answers[id].wrong.map((code) => ({ id, q, code, kind: "wrong" as const })),
]);

const failures: string[] = [];
function judge({ id, q, code, kind }: Case, list: boolean[]) {
  const passed = list.every(Boolean);
  // nothing is ticked before anything is written (the CSS page already has its h1, so one of its checks is)
  const ok = kind === "right" ? passed : kind === "wrong" || q.lang === "css" ? !passed : !list.some(Boolean);
  if (!ok) failures.push(`${id} ${kind} ${JSON.stringify(code)} -> ${JSON.stringify(list)}`);
}

/* PHP */
const php = new PhpNode();
let output = "";
const take = (e: Event) => {
  const d = (e as CustomEvent).detail;
  output += Array.isArray(d) ? d.join("") : String(d);
};
php.addEventListener("output", take);
php.addEventListener("error", take);
for (const c of cases.filter((x) => x.q.lang === "php")) {
  await php.refresh();
  output = "";
  await php.run(c.code);
  judge(c, runPhpChecks(c.code, output, c.q.tests));
}

/* HTML and CSS */
const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
assert.ok(browser, "no Chrome or Edge found: set CHROME to its path");

const pages = cases
  .filter((c) => c.q.lang !== "php")
  .map((c) => ({
    html:
      c.q.lang === "css"
        ? `<!doctype html><html><head><style>${c.code}</style></head><body>${c.q.page}</body></html>`
        : `<!doctype html><html><body>${c.code}</body></html>`,
    tests: c.q.tests,
    source: c.code,
    c,
  }));

const checks = stripTypeScriptTypes(readFileSync(new URL("./checks.ts", import.meta.url), "utf8"));
const script = `(async () => {
  const { runChecks } = await import("data:text/javascript,${encodeURIComponent(checks).replace(/'/g, "%27")}");
  const lists = [];
  for (const page of ${JSON.stringify(pages.map(({ html, tests, source }) => ({ html, tests, source })))}) {
    const frame = document.createElement("iframe");
    frame.sandbox = "allow-same-origin";
    frame.srcdoc = page.html;
    const loaded = new Promise((resolve) => (frame.onload = resolve));
    document.body.append(frame);
    await loaded;
    lists.push(runChecks(frame.contentDocument, page.tests, page.source));
    frame.remove();
  }
  return lists;
})()`;

const profile = mkdtempSync(`${tmpdir()}/syntrash-checks-`);
const chrome = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], {
  stdio: "ignore",
});
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  let target: { type: string; webSocketDebuggerUrl: string } | undefined;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(200);
    try {
      const port = readFileSync(`${profile}/DevToolsActivePort`, "utf8").split("\n")[0];
      const targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as NonNullable<typeof target>[];
      target = targets.find((t) => t.type === "page");
    } catch {
      /* the browser is still starting */
    }
  }
  assert.ok(target, "the browser did not start");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => ((socket.onopen = resolve), (socket.onerror = reject)));
  const reply = new Promise<any>((resolve) => (socket.onmessage = (m) => resolve(JSON.parse(String(m.data)))));
  socket.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: script, awaitPromise: true, returnByValue: true } }));
  const { result } = await reply;
  assert.ok(!result.exceptionDetails, result.exceptionDetails?.exception?.description);
  (result.result.value as boolean[][]).forEach((list, i) => judge(pages[i].c, list));
  socket.close();
} finally {
  const gone = new Promise((resolve) => chrome.once("exit", resolve));
  chrome.kill();
  await gone;
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch {
    /* Windows can hold the profile a moment longer; it is in the temp folder */
  }
}

assert.deepEqual(failures, []);
console.log(`code task checks: ${cases.length} answers, all checked right`);
process.exit(0);
