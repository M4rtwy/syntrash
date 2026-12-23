import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { icon, pose } from "../assets";
import { Code, pickText } from "../components/exercises";
import { courseLessons, courses } from "../data/course";
import { lessonQuestions, type Choice } from "../data/lessons";
import { placement } from "../data/placement";
import { useI18n } from "../i18n/i18n";
import { completeSpeed } from "../state/game";
import { useClock, useProgress } from "../state/progress";
import { play } from "../state/sound";

const QUESTIONS = 20;
const SECONDS = 60;

/** Every multiple choice question of the courses, in a random order. */
function pool(): Choice[] {
  const fromLessons = courses.flatMap((c) => courseLessons(c).flatMap((k) => lessonQuestions[k] ?? []));
  const fromTests = Object.values(placement).flat();
  const all = [...fromLessons, ...fromTests].filter((q): q is Choice => !q.type || q.type === "choice");
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

/** 20 quick questions against the clock: no hearts, no second chances. */
export default function Speed() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { progress, commit } = useProgress();
  const [round, setRound] = useState(0); // bumps on "again"
  const questions = useMemo(() => pool().slice(0, QUESTIONS), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<"ready" | "run" | "over">("ready");
  const [startedAt, setStartedAt] = useState(0);
  const [i, setI] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<{ xp: number; gems: number; record: boolean } | null>(null);
  const clock = useClock(100);
  const left = Math.max(0, SECONDS - (clock - startedAt) / 1000);
  const saved = useRef(false);
  const [ranOut, setRanOut] = useState(false); // the clock keeps counting on the result screen, so note why the round ended
  const nextTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (phase === "run" && left <= 0) {
      window.clearTimeout(nextTimer.current); // a late "next question" must not move a new round
      setRanOut(true);
      setPhase("over");
    }
  }, [phase, left]);

  useEffect(() => {
    if (phase !== "over" || saved.current) return;
    saved.current = true;
    play("done");
    const r = completeSpeed(progress, correct, Date.now());
    commit(r.p);
    setResult({ xp: r.xp, gems: r.gems, record: r.record });
  }, [phase, progress, correct, commit]);

  const start = () => {
    saved.current = false;
    setI(0); setCorrect(0); setPicked(null); setResult(null); setRanOut(false);
    setStartedAt(Date.now());
    setPhase("run");
  };

  const answer = (n: number) => {
    if (picked !== null || phase !== "run") return;
    const ok = n === questions[i].answer;
    setPicked(n);
    play(ok ? "correct" : "wrong");
    if (ok) setCorrect((c) => c + 1);
    nextTimer.current = window.setTimeout(() => {
      if (i + 1 >= QUESTIONS) setPhase("over");
      else { setI(i + 1); setPicked(null); }
    }, 450);
  };

  if (phase === "ready" || phase === "over") {
    const over = phase === "over";
    return (
      <div className="lesson lesson--end">
        <div className="end">
          <img className="end__pose" src={pose(over ? (correct >= 12 ? "pose-17-winner" : "pose-02-happy") : "pose-20-dance")} alt="" />
          <h1 className="end__title">{over ? t("speed.done") : t("speed.title")}</h1>
          <p className="end__text">{over ? (ranOut ? t("speed.over") : "") : t("speed.ready", { n: QUESTIONS })}</p>
          {!over && progress.bestSpeed > 0 && <p className="end__text">{t("speed.best", { n: progress.bestSpeed })}</p>}
          {over && (
            <>
              <div className="end__stats">
                <div className="stat stat--acc">
                  <span className="stat__label">{t("speed.score")}</span>
                  <span className="stat__value"><img src={icon("timer")} alt="" width={30} height={30} /> {correct}/{QUESTIONS}</span>
                </div>
                <div className="stat stat--xp">
                  <span className="stat__label">{t("lesson.done.xp")}</span>
                  <span className="stat__value"><img src={icon("xp-bolt")} alt="" width={30} height={30} /> {result?.xp ?? 0}</span>
                </div>
                {!!result?.gems && (
                  <div className="stat stat--gem">
                    <span className="stat__label">{t("stat.gems")}</span>
                    <span className="stat__value"><img src={icon("gem")} alt="" width={30} height={30} /> +{result.gems}</span>
                  </div>
                )}
              </div>
              {result?.record && <p className="note note--goal">{t("speed.record")}</p>}
            </>
          )}
        </div>
        <footer className="bottom bottom--plain bottom--two">
          <Link className="btn btn--secondary" to="/practice">{t("speed.back")}</Link>
          <button className="btn" onClick={() => { if (over) setRound((r) => r + 1); start(); }}>{over ? t("speed.again") : t("speed.go")}</button>
        </footer>
      </div>
    );
  }

  const q = questions[i];
  return (
    <div className="lesson">
      <header className="lesson__top">
        <button className="lesson__close" onClick={() => navigate("/practice")} aria-label={t("lesson.close")}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
        </button>
        <div className="bar lesson__bar" role="progressbar" aria-valuemin={0} aria-valuemax={SECONDS} aria-valuenow={Math.round(left)}>
          <div className={`bar__fill${left < 10 ? " bar__fill--hot" : ""}`} style={{ width: `${(left / SECONDS) * 100}%` }} />
        </div>
        <span className="pill pill--ghost">{i + 1}/{QUESTIONS}</span>
      </header>
      <main className="lesson__body">
        <h1 className="lesson__q">{pickText(q.q, lang)}</h1>
        {q.code && <Code text={q.code} slot={q.code.includes("___") && picked !== null ? pickText(q.options[picked], lang) : q.code.includes("___") ? null : undefined} />}
        <div className="options">
          {q.options.map((opt, n) => {
            const state = picked === null ? "" : n === q.answer ? "correct" : n === picked ? "wrong" : "";
            return (
              <button key={n} className={`option ${state ? `option--${state}` : ""}`} disabled={picked !== null} onClick={() => answer(n)}>
                <span className="option__key">{"ABCD"[n]}</span>
                <span className="option__text">{pickText(opt, lang)}</span>
              </button>
            );
          })}
        </div>
        <p className="speed__score">{t("speed.score")}: {correct}</p>
      </main>
    </div>
  );
}
