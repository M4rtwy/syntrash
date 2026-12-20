import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { icon, pose } from "../assets";
import { units } from "../data/course";
import { lessonQuestions, type Text } from "../data/lessons";
import { useI18n } from "../i18n/i18n";
import { useProgress } from "../state/useProgress";

const LETTERS = ["A", "B", "C", "D"];
const XP_PER_QUESTION = 10;
const allLessons = units.flatMap((u) => u.lessons);

/** Colours the little code samples: comments muted, tags blue, strings yellow, the rest white. */
function Code({ text }: { text: string }) {
  const parts = text.split(/(<!--[\s\S]*?-->|<\/?[A-Za-z0-9_]+[^>]*>)/g);
  return (
    <pre className="code" aria-label="code">
      {parts.map((part, i): ReactNode => {
        if (part.startsWith("<!--")) return <span key={i} className="tok-c">{part}</span>;
        if (/^<\/?[A-Za-z0-9_]/.test(part)) {
          return (
            <span key={i} className="tok-t">
              {part.split(/("[^"]*")/g).map((p, j) => (p.startsWith('"') ? <span key={j} className="tok-s">{p}</span> : p))}
            </span>
          );
        }
        return part;
      })}
    </pre>
  );
}

type Status = "idle" | "correct" | "wrong";
type Screen = "quiz" | "done" | "out";

export default function Lesson() {
  const { n } = useParams();
  const index = Number(n);
  const key = Number.isInteger(index) ? allLessons[index] : undefined;
  const questions = key ? lessonQuestions[key] : undefined;
  if (!questions) return <Navigate to="/learn" replace />;
  return <Quiz key={key} index={index} questions={questions} />;
}

function Quiz({ index, questions }: { index: number; questions: NonNullable<(typeof lessonQuestions)[string]> }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { progress, update } = useProgress();
  const pick = (x: string | Text) => (typeof x === "string" ? x : x[lang]);

  const total = questions.length;
  const [queue, setQueue] = useState<number[]>(() => questions.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [solved, setSolved] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [screen, setScreen] = useState<Screen>(progress.hearts <= 0 ? "out" : "quiz");
  const saved = useRef(false);

  const qi = queue[pos];
  const q = questions[qi];
  const canSkip = status === "idle" && queue.length - pos > 1;

  const leave = useCallback(() => navigate("/learn"), [navigate]);

  const check = useCallback(() => {
    if (selected === null || status !== "idle") return;
    if (selected === q.answer) {
      setStatus("correct");
      setSolved((s) => s + 1);
    } else {
      setStatus("wrong");
      setMistakes((m) => m + 1);
      setQueue((qq) => [...qq, qi]); // a wrong question comes back at the end
      update({ hearts: Math.max(0, progress.hearts - 1) });
    }
  }, [selected, status, q, qi, progress.hearts, update]);

  const next = useCallback(() => {
    if (status === "wrong" && progress.hearts <= 0) return setScreen("out");
    if (status === "correct" && solved >= total) return setScreen("done");
    setPos((p) => p + 1);
    setSelected(null);
    setStatus("idle");
  }, [status, progress.hearts, solved, total]);

  const skip = () => {
    setQueue((qq) => [...qq, qi]);
    setPos((p) => p + 1);
    setSelected(null);
  };

  // finishing a lesson: XP, and the next lesson unlocks (once)
  useEffect(() => {
    if (screen !== "done" || saved.current) return;
    saved.current = true;
    update({ xp: progress.xp + total * XP_PER_QUESTION, completed: Math.max(progress.completed, index + 1) });
  }, [screen, progress.xp, progress.completed, total, index, update]);

  // keyboard: A-D or 1-4 pick an answer, Enter checks / continues, Esc closes
  useEffect(() => {
    if (screen !== "quiz") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      const slot = "abcd".indexOf(k) >= 0 ? "abcd".indexOf(k) : "1234".indexOf(k);
      if (slot >= 0 && slot < q.options.length && status === "idle") setSelected(slot);
      else if (e.key === "Enter") (status === "idle" ? check : next)();
      else if (e.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, q, status, check, next, leave]);

  if (screen === "done") {
    const accuracy = Math.round((total / (total + mistakes)) * 100);
    return (
      <div className="lesson lesson--end">
        <div className="end">
          <img className="end__pose" src={pose("pose-03-celebrate")} alt="" />
          <h1 className="end__title">{t("lesson.done.title")}</h1>
          <p className="end__text">{t("lesson.done.text")}</p>
          <div className="end__stats">
            <div className="stat stat--xp">
              <span className="stat__label">{t("lesson.done.xp")}</span>
              <span className="stat__value"><img src={icon("xp-bolt")} alt="" width={30} height={30} /> {total * XP_PER_QUESTION}</span>
            </div>
            <div className="stat stat--acc">
              <span className="stat__label">{t("lesson.done.acc")}</span>
              <span className="stat__value"><img src={icon("target")} alt="" width={30} height={30} /> {accuracy}%</span>
            </div>
          </div>
        </div>
        <footer className="bottom bottom--plain">
          <button className="btn btn--wide" onClick={leave}>{t("lesson.done.next")}</button>
        </footer>
      </div>
    );
  }

  if (screen === "out") {
    return (
      <div className="lesson lesson--end">
        <div className="end">
          <img className="end__pose" src={pose("pose-05-sad")} alt="" />
          <h1 className="end__title">{t("lesson.out.title")}</h1>
          <p className="end__text">{t("lesson.out.text")}</p>
        </div>
        <footer className="bottom bottom--plain">
          <button
            className="btn btn--wide"
            onClick={() => {
              update({ hearts: 5 }); // demo: there is no timer yet, so the hearts simply come back
              leave();
            }}
          >
            {t("lesson.out.back")}
          </button>
        </footer>
      </div>
    );
  }

  return (
    <div className={`lesson lesson--${status}`}>
      <header className="lesson__top">
        <button className="lesson__close" onClick={leave} aria-label={t("lesson.close")}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
        </button>
        <div className="bar lesson__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={solved}>
          <div className="bar__fill" style={{ width: `${(solved / total) * 100}%` }} />
        </div>
        <span className="pill pill--heart" title={t("lesson.hearts")}>
          <img src={icon("heart-full")} alt="" width={30} height={30} />
          {progress.hearts}
        </span>
      </header>

      <main className="lesson__body">
        <h1 className="lesson__q">{pick(q.q)}</h1>
        {q.code && <Code text={q.code} />}
        <div className="options" role="radiogroup" aria-label={t("lesson.options")}>
          {q.options.map((opt, i) => {
            const chosen = selected === i;
            const state = status === "idle" ? (chosen ? "chosen" : "") : chosen ? status : "";
            return (
              <button
                key={i}
                className={`option ${state ? `option--${state}` : ""}`}
                role="radio"
                aria-checked={chosen}
                disabled={status !== "idle"}
                onClick={() => setSelected(i)}
              >
                <span className="option__key">{LETTERS[i]}</span>
                <span className={`option__text${typeof opt === "string" && /^[<"\w]*[<"=]/.test(opt) ? " option__text--code" : ""}`}>{pick(opt)}</span>
              </button>
            );
          })}
        </div>
      </main>

      {status === "idle" ? (
        <footer className="bottom">
          {canSkip ? <button className="btn btn--secondary btn--small" onClick={skip}>{t("lesson.skip")}</button> : <span />}
          <button className="btn btn--small" disabled={selected === null} onClick={check}>{t("lesson.check")}</button>
        </footer>
      ) : (
        <footer className={`bottom bottom--${status}`} role="status">
          <img className="bottom__pose" src={pose(status === "correct" ? "pose-12-love" : "pose-05-sad")} alt="" />
          <div className="bottom__msg">
            <strong>{t(status === "correct" ? "lesson.ok" : "lesson.no")}</strong>
            {status === "correct" ? (
              <span>{pick(q.ok)}</span>
            ) : (
              <span>
                {t("lesson.answerWas")} <code>{pick(q.options[q.answer])}</code>
                <em>{pick(q.no)}</em>
              </span>
            )}
          </div>
          <button className={`btn btn--small${status === "wrong" ? " btn--red" : ""}`} onClick={next}>{t("lesson.continue")}</button>
        </footer>
      )}
    </div>
  );
}
