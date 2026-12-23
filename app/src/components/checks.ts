// The tests of a write-code task, apart from the editor so they can be checked without it (see checks.test.ts).
import type { Check } from "../data/lessons";

/** A comment, or a tag with its slash and name. Comments come first, so tags inside them do not count. */
const HTML_TOKEN = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-z][^\s/>]*)(?:"[^"]*"|'[^']*'|[^'">])*>/gi;

/** Every `<tag>` in the source has its own `</tag>`. The browser repairs forgotten ones, so the page alone cannot tell. */
function isClosed(source: string, tag: string): boolean {
  let open = 0;
  let pairs = 0;
  for (const [, slash, name] of source.matchAll(HTML_TOKEN)) {
    if (name?.toLowerCase() !== tag) continue;
    if (!slash) open++;
    else if (!open) return false;
    else {
      open--;
      pairs++;
    }
  }
  return open === 0 && pairs > 0;
}

export function runChecks(doc: Document, tests: Check[], source: string): boolean[] {
  const view = doc.defaultView;
  return tests.map((t) => {
    if (t.closed) return t.closed.every((tag) => isClosed(source, tag));
    if (!t.sel) return false;
    const els = [...doc.querySelectorAll(t.sel)];
    if (!els.length) return false;
    if (t.count !== undefined && els.length !== t.count) return false;
    if (t.text && !els.some((e) => (e.textContent ?? "").toLowerCase().includes(t.text!.toLowerCase()))) return false;
    if (t.attr && !els.some((e) => (e.getAttribute(t.attr!) ?? "").trim() !== "")) return false;
    if (t.style && !els.some((e) => view?.getComputedStyle(e).getPropertyValue(t.style![0]) === t.style![1])) return false;
    return true;
  });
}

/** A PHP string (kept) or a comment (dropped). A line comment also ends at `?>`. */
const PHP_STRING_OR_COMMENT = /("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|\/\*[\s\S]*?(?:\*\/|$)|(?:\/\/|#)(?:(?!\?>)[^\n])*/g;

/** Tests for a PHP task: they look at what the script printed and at the code itself (not at its comments). */
export function runPhpChecks(code: string, output: string, tests: Check[]): boolean[] {
  const printed = output.trim();
  const source = code.replace(PHP_STRING_OR_COMMENT, (_, string?: string) => string ?? " ");
  return tests.map((t) => {
    if (t.out !== undefined && printed !== t.out) return false;
    if (t.outRe && !new RegExp(t.outRe).test(printed)) return false;
    if (t.src && !new RegExp(t.src).test(source)) return false;
    return true;
  });
}
