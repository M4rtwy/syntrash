import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { icon, pose } from "../assets";
import type { Blocks, Bug, Check, Choice, CodeTask, Gap, Text } from "../data/lessons";
import { useI18n, type Lang } from "../i18n/i18n";
import { runPhp, stopPhp } from "../php/runner";

/** What an exercise tells the lesson screen: can it be checked, and is the answer right. */
export type Report = { ready: boolean; correct: boolean; detail?: string } | null;
export type Verdict = "idle" | "correct" | "wrong";
type Props<T> = { q: T; locked: boolean; verdict: Verdict; onReport: (r: Report) => void };

export const pickText = (x: string | Text, lang: Lang) => (typeof x === "string" ? x : x[lang]);
const LETTERS = ["A", "B", "C", "D"];

/* ------------------------------------------------------------------ code sample */

/** Colours a bit of code: comments muted, tags blue, strings yellow. `___` becomes the slot (when `slot` is given). */
export function Highlight({ text, slot, slotState = "" }: { text: string; slot?: string | null; slotState?: string }) {
  const withSlots = (s: string, key: string): ReactNode[] =>
    slot === undefined
      ? [s]
      : s.split(/(___)/g).map((p, i) =>
          p === "___" ? (
            <span key={`${key}${i}`} className={`slot ${slot === null ? "slot--empty" : "slot--filled"} ${slotState && slot !== null ? `slot--${slotState}` : ""}`}>
              {slot ?? "\u00a0\u00a0\u00a0\u00a0"}
            </span>
          ) : (
            p
          ),
        );
  const parts = text.split(/(<!--[\s\S]*?-->|<\/?[A-Za-z0-9_]+[^>]*>)/g);
  return (
    <>
      {parts.map((part, i): ReactNode => {
        if (part.startsWith("<!--")) return <span key={i} className="tok-c">{part}</span>;
        if (/^<\/?[A-Za-z0-9_]/.test(part)) {
          return (
            <span key={i} className="tok-t">
              {part.split(/("[^"]*")/g).map((p, j) => (p.startsWith('"') ? <span key={j} className="tok-s">{withSlots(p, `s${i}${j}`)}</span> : withSlots(p, `t${i}${j}`)))}
            </span>
          );
        }
        return <span key={i}>{withSlots(part, `p${i}`)}</span>;
      })}
    </>
  );
}

export function Code({ text, slot, slotState }: { text: string; slot?: string | null; slotState?: string }) {
  return (
    <pre className="code" aria-label="code">
      <Highlight text={text} slot={slot} slotState={slotState} />
    </pre>
  );
}

/* ------------------------------------------------------------------ choice A-D */

export function ChoiceExercise({ q, locked, verdict, onReport }: Props<Choice>) {
  const { lang } = useI18n();
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => onReport(selected === null ? null : { ready: true, correct: selected === q.answer }), [selected, q, onReport]);

  useEffect(() => {
    if (locked) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      const slot = "abcd".indexOf(k) >= 0 ? "abcd".indexOf(k) : "1234".indexOf(k);
      if (k.length === 1 && slot >= 0 && slot < q.options.length) {
        setSelected(slot);
        // an option or Skip clicked before still has the focus: Enter must not press it again
        (document.activeElement as HTMLElement | null)?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, q]);

  const chosenWord = selected === null ? null : pickText(q.options[selected], lang);
  return (
    <>
      <h1 className="lesson__q">{pickText(q.q, lang)}</h1>
      {q.code && <Code text={q.code} slot={q.code.includes("___") ? chosenWord : undefined} />}
      <div className="options" role="radiogroup">
        {q.options.map((opt, i) => {
          const chosen = selected === i;
          const state = !locked ? (chosen ? "chosen" : "") : chosen ? verdict : "";
          return (
            <button key={i} className={`option ${state ? `option--${state}` : ""}`} role="radio" aria-checked={chosen} disabled={locked} onClick={() => setSelected(i)}>
              <span className="option__key">{LETTERS[i]}</span>
              <span className={`option__text${typeof opt === "string" && /^[<"\w]*[<"=]/.test(opt) ? " option__text--code" : ""}`}>{pickText(opt, lang)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ fill the gap */

export function GapExercise({ q, locked, verdict, onReport }: Props<Gap>) {
  const { lang } = useI18n();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => onReport(sel === null ? null : { ready: true, correct: sel === q.answer }), [sel, q, onReport]);
  return (
    <>
      <h1 className="lesson__q">{pickText(q.q, lang)}</h1>
      <p className="lesson__sub">{pickText(q.hint, lang)}</p>
      <Code text={q.code} slot={sel === null ? null : q.options[sel]} slotState={locked ? verdict : ""} />
      <div className="bank">
        {q.options.map((o, i) => (
          <button key={i} className={`chip ${sel === i ? "chip--used" : ""}`} disabled={locked} onClick={() => setSel(sel === i ? null : i)}>
            {o}
          </button>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ tap the line with the bug */

export function BugExercise({ q, locked, verdict, onReport }: Props<Bug>) {
  const { lang } = useI18n();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => onReport(sel === null ? null : { ready: true, correct: sel === q.bug }), [sel, q, onReport]);
  return (
    <>
      <h1 className="lesson__q">{pickText(q.q, lang)}</h1>
      <div className="bugbox">
        <img className="bugbox__bug" src={icon("bug")} alt="" width={54} height={54} />
        <div className="bugcode" role="radiogroup">
          {q.lines.map((line, i) => {
            const mine = sel === i;
            const state = !locked ? (mine ? "sel" : "") : mine ? verdict : verdict === "wrong" && i === q.bug ? "reveal" : "";
            return (
              <button key={i} className={`bugline ${state ? `bugline--${state}` : ""}`} role="radio" aria-checked={mine} disabled={locked} onClick={() => setSel(i)}>
                <span className="bugline__n">{i + 1}</span>
                <span className="bugline__code"><Highlight text={line} /></span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="tip"><img src={icon("hint")} alt="" width={30} height={30} />{pickText(q.hint, lang)}</p>
    </>
  );
}

/* ------------------------------------------------------------------ build the line */

function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** A shuffle that is the same on every render (no Math.random: the same exercise always looks the same). */
function shuffled<T>(items: T[], seed: string): T[] {
  const a = [...items];
  let s = hashStr(seed) || 1;
  const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0) / 4294967296);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function BlocksExercise({ q, locked, verdict, onReport }: Props<Blocks>) {
  const { lang } = useI18n();
  const pool = useMemo(() => {
    let p = shuffled([...q.pieces, ...q.extra], q.pieces.join("|"));
    if (!q.extra.length && p.join("|") === q.pieces.join("|")) p = [...p.slice(1), p[0]];
    return p;
  }, [q]);
  const [placed, setPlaced] = useState<number[]>([]);
  useEffect(() => {
    const words = placed.map((i) => pool[i]);
    onReport(placed.length ? { ready: true, correct: words.length === q.pieces.length && words.every((w, i) => w === q.pieces[i]) } : null);
  }, [placed, pool, q, onReport]);

  return (
    <>
      <div className="blocks">
        <div className="blocks__mascot">
          {q.say && <p className="say">{pickText(q.say, lang)}</p>}
          <img src={pose("pose-08-thinking")} alt="" />
        </div>
        <div className="blocks__main">
          <h1 className="lesson__q lesson__q--left">{pickText(q.q, lang)}</h1>
          <p className="lesson__sub lesson__sub--left">{pickText(q.hint, lang)}</p>
          <div className={`build ${locked ? `build--${verdict}` : ""}`} aria-live="polite">
            {placed.map((idx, k) => (
              <button key={`${idx}-${k}`} className="piece piece--placed" disabled={locked} onClick={() => setPlaced(placed.filter((_, j) => j !== k))}>
                {pool[idx]}
              </button>
            ))}
          </div>
          <div className="pool">
            {pool.map((p, i) => (
              <button key={i} className={`piece ${placed.includes(i) ? "piece--used" : ""}`} disabled={locked || placed.includes(i)} onClick={() => setPlaced([...placed, i])}>
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ write code, tests check it */

const PAGE_BASE = "body{margin:18px;font:16px/1.4 system-ui,sans-serif;color:#15151f;background:#fff}h1,h2{margin:.25em 0}";

function buildDoc(q: CodeTask, code: string) {
  const head = `<style>${PAGE_BASE}</style>${q.lang === "css" ? `<style>${code}</style>` : ""}`;
  const body = q.lang === "css" ? (q.page ?? "") : code;
  const doc = `<!doctype html><html><head><meta charset="utf-8">${head}</head><body>${body}</body></html>`;
  return { id: String(hashStr(doc)), html: doc.replace("<head>", `<head><meta name="sid" content="${hashStr(doc)}">`) };
}

export function runChecks(doc: Document, tests: Check[]): boolean[] {
  const view = doc.defaultView;
  return tests.map((t) => {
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

/** Tests for a PHP task: they look at what the script printed and at the code itself. */
export function runPhpChecks(code: string, output: string, tests: Check[]): boolean[] {
  const printed = output.trim();
  return tests.map((t) => {
    if (t.out !== undefined && printed !== t.out) return false;
    if (t.outRe && !new RegExp(t.outRe).test(printed)) return false;
    if (t.src && !new RegExp(t.src).test(code)) return false;
    return true;
  });
}

export function CodeExercise({ q, locked, verdict, onReport }: Props<CodeTask>) {
  const { lang, t } = useI18n();
  const [code, setCode] = useState(q.starter);
  const [res, setRes] = useState<{ id: string; list: boolean[] } | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const isPhp = q.lang === "php";
  const built = useMemo(() => (isPhp ? { id: String(hashStr(code)), html: "" } : buildDoc(q, code)), [q, code, isPhp]);
  const [php, setPhp] = useState<{ id: string; output: string; problem: "timeout" | "failed" | null } | null>(null);
  const [running, setRunning] = useState(false);

  // PHP: run the script a moment after the typing stops
  useEffect(() => {
    if (!isPhp) return;
    let live = true;
    setRunning(true);
    const id = built.id;
    const timer = window.setTimeout(async () => {
      const r = await runPhp(code);
      if (!live) return;
      setPhp({ id, output: r.output, problem: r.timedOut ? "timeout" : r.failed ? "failed" : null });
      setRunning(false);
    }, 450);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [code, isPhp, built.id]);
  useEffect(() => () => { if (isPhp) stopPhp(); }, [isPhp]);

  const onLoad = () => {
    const d = frame.current?.contentDocument;
    const id = d?.querySelector('meta[name="sid"]')?.getAttribute("content");
    if (d && id) setRes({ id, list: runChecks(d, q.tests) });
  };

  const fresh = isPhp ? php?.id === built.id : res?.id === built.id;
  const list = !fresh ? q.tests.map(() => false) : isPhp ? runPhpChecks(code, php!.output, q.tests) : res!.list;
  const changed = code.trim() !== q.starter.trim();
  useEffect(() => {
    if (!changed || !fresh) return onReport(null);
    const first = list.findIndex((x) => !x);
    onReport({ ready: true, correct: first === -1, detail: first === -1 ? undefined : pickText(q.tests[first].label, lang) });
  }, [changed, fresh, res, php, q, lang, onReport]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: a, selectionEnd: b } = el;
    setCode(code.slice(0, a) + "  " + code.slice(b));
    requestAnimationFrame(() => el.setSelectionRange(a + 2, a + 2));
  };

  return (
    <div className="editor">
      <aside className="editor__task">
        <h1 className="lesson__q lesson__q--left">{pickText(q.q, lang)}</h1>
        <p className="editor__text">{pickText(q.task, lang)}</p>
        <ul className="checks" aria-label={t("ex.tests")}>
          {q.tests.map((c, i) => (
            <li key={i} className={list[i] ? "check check--ok" : "check"}>
              {list[i] ? <img src={icon("correct")} alt="" width={26} height={26} /> : <span className="check__dot" />}
              {pickText(c.label, lang)}
            </li>
          ))}
        </ul>
        <p className="tip tip--yellow"><img src={icon("hint")} alt="" width={28} height={28} />{pickText(q.hint, lang)}</p>
      </aside>
      <section className="editor__work">
        <span className="editor__file">{q.file ?? (q.lang === "css" ? "style.css" : "index.html")}</span>
        <textarea
          className={`editor__code ${locked ? `editor__code--${verdict}` : ""}`}
          value={code}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          readOnly={locked}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label={q.file ?? "code"}
        />
        <span className="editor__label">{isPhp ? t("ex.output") : t("ex.result")}</span>
        {isPhp ? (
          <pre className="editor__output" aria-live="polite">
            {php?.problem === "timeout" ? t("ex.php.timeout") : php?.problem === "failed" ? t("ex.php.failed") : fresh ? php!.output || t("ex.php.empty") : running ? t("ex.php.running") : ""}
          </pre>
        ) : (
          <iframe ref={frame} className="editor__result" title={t("ex.result")} sandbox="allow-same-origin" srcDoc={built.html} onLoad={onLoad} />
        )}
      </section>
    </div>
  );
}
