import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { icon, pose } from "../assets";
import { StreakScreen, UnitScreen } from "../components/rewards";
import { BlocksExercise, BugExercise, ChoiceExercise, CodeExercise, GapExercise, pickText, type Report, type Verdict } from "../components/exercises";
import { courseById, courseLessons, courseOfLesson } from "../data/course";
import { placement } from "../data/placement";
import { lessonQuestions, type Exercise } from "../data/lessons";
import { useI18n } from "../i18n/i18n";
import {
  addMistake, buy, claimChest, completedIn, completeLesson, completePractice, displayStreak, heartsNextIn, levelFromScore, loseHeart, mistakeId, removeMistake, setLevel, SHOP, unitComplete,
} from "../state/game";
import { clock, useClock, useProgress } from "../state/progress";
import { play } from "../state/sound";


type Screen = "quiz" | "done" | "out";

export default function Lesson() {
  const { key } = useParams();
  const { progress } = useProgress();
  const course = key ? courseOfLesson(key) : undefined;
  const questions = key ? lessonQuestions[key] : undefined;
  if (!key || !course || !questions) return <Navigate to="/learn" replace />;
  const index = courseLessons(course).indexOf(key);
  if (index > completedIn(progress, course.id)) return <Navigate to="/learn" replace />; // a locked lesson
  return <Quiz key={key} mode="lesson" course={course.id} lessonIndex={index} questions={questions} refs={questions.map((_, i) => mistakeId(key, i))} />;
}

/** The quiz at the start of a course: five questions, no hearts, and the answer decides the level. */
export function Placement() {
  const { course } = useParams();
  const questions = course ? placement[course] : undefined;
  if (!course || !questions) return <Navigate to="/courses" replace />;
  return <Quiz key={course} mode="placement" course={course} questions={questions} refs={questions.map((_, i) => mistakeId(`placement.${course}`, i))} />;
}

/** Practice rounds: the exercises you missed, or every fill-the-gap in the course. */
export function Practice() {
  const { kind } = useParams();
  const { progress } = useProgress();
  // the round is picked once, when it starts: answering moves exercises out of the mistakes list while it runs
  const [picked] = useState(() => {
    const all = Object.entries(lessonQuestions).flatMap(([key, list]) => list.map((q, i) => ({ q, id: mistakeId(key, i) })));
    if (kind === "mistakes") return all.filter((x) => progress.mistakes.includes(x.id)).slice(0, 8);
    if (kind === "gaps") return all.filter((x) => (x.q.type === "gap" || x.q.type === "bug") && courseOfLesson(x.id.split("#")[0])).slice(0, 8);
    return [];
  });
  if (!picked.length) return <Navigate to="/practice" replace />;
  return <Quiz key={kind} mode="practice" questions={picked.map((x) => x.q)} refs={picked.map((x) => x.id)} />;
}

function Exercise({ q, verdict, onReport }: { q: Exercise; verdict: Verdict; onReport: (r: Report) => void }) {
  const props = { locked: verdict !== "idle", verdict, onReport };
  switch (q.type) {
    case "gap":
      return <GapExercise q={q} {...props} />;
    case "bug":
      return <BugExercise q={q} {...props} />;
    case "blocks":
      return <BlocksExercise q={q} {...props} />;
    case "code":
      return <CodeExercise q={q} {...props} />;
    default:
      return <ChoiceExercise q={q} {...props} />;
  }
}

type Mode = "lesson" | "practice" | "placement";

function Quiz({ mode, course = "", lessonIndex = 0, questions, refs }: { mode: Mode; course?: string; lessonIndex?: number; questions: Exercise[]; refs: string[] }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { progress, now, commit } = useProgress();
  const tick = useClock();
  const practice = mode === "practice";
  const test = mode === "placement"; // the start-of-course quiz: nothing is lost, nothing is saved but the level
  const pick = (x: string | { en: string; pl: string }) => pickText(x, lang);

  const total = questions.length;
  const [queue, setQueue] = useState<number[]>(() => questions.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [report, setReport] = useState<Report>(null);
  const [status, setStatus] = useState<Verdict>("idle");
  const [solved, setSolved] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [screen, setScreen] = useState<Screen>(mode === "lesson" && progress.hearts <= 0 ? "out" : "quiz");
  const [run, setRun] = useState(0); // right answers in a row
  const [comboXp, setComboXp] = useState(0);
  const [step, setStep] = useState<"result" | "streak" | "unit">("result");
  const [reward, setReward] = useState<{ xp: number; gems: number; streakUp: boolean; hearts: number; frozen: number; combo: number; goalReached: boolean; levelUp: number | null; unit: boolean } | null>(null);
  const saved = useRef(false);

  const qi = queue[pos];
  const q = questions[qi];
  const isCode = q?.type === "code";
  const canSkip = !test && status === "idle" && queue.length - pos > 1;

  const leave = useCallback(() => navigate(test ? `/level/${course}` : practice ? "/practice" : "/learn"), [navigate, practice, test, course]);

  const check = useCallback(() => {
    if (!report?.ready || status !== "idle") return;
    if (report.correct) {
      setStatus("correct");
      play("correct");
      setSolved((n) => n + 1);
      setRun((r) => r + 1);
      if (!test && run + 1 >= 3) setComboXp((c) => c + 2); // from the third in a row, every right answer adds a little XP
      if (practice) commit(removeMistake(progress, refs[qi])); // a miss made in a lesson stays until it is practised
    } else {
      setStatus("wrong");
      play("wrong");
      setRun(0);
      setMistakes((m) => m + 1);
      if (test) return; // a test: no hearts, no second try
      if (!isCode) setQueue((qq) => [...qq, qi]); // a wrong question comes back at the end; a code task is simply tried again
      const missed = addMistake(progress, refs[qi]);
      commit(practice ? missed : loseHeart(missed, Date.now())); // practice is free
    }
  }, [report, status, isCode, qi, progress, refs, practice, test, run, commit]);

  const next = useCallback(() => {
    if (test) return pos >= total - 1 ? setScreen("done") : (setPos((p) => p + 1), setReport(null), setStatus("idle"));
    if (status === "wrong" && !practice && progress.hearts <= 0) return setScreen("out");
    if (status === "correct" && solved >= total) return setScreen("done");
    if (status === "wrong" && isCode) return setStatus("idle"); // keep the code, try again
    setPos((p) => p + 1);
    setReport(null);
    setStatus("idle");
  }, [status, progress.hearts, solved, total, isCode, practice, test, pos]);

  const skip = () => {
    setQueue((qq) => [...qq, qi]);
    setPos((p) => p + 1);
    setReport(null);
  };

  // finishing: XP, gems, streak and the next lesson (once)
  useEffect(() => {
    if (screen !== "done" || saved.current) return;
    saved.current = true;
    play("done");
    const at = Date.now();
    if (test) {
      commit(setLevel(progress, course, levelFromScore(solved, total)));
    } else if (practice) {
      const r = completePractice(progress, total, at);
      commit(r.p);
      setReward({ xp: total * 5, gems: 0, streakUp: false, hearts: r.hearts, frozen: 0, combo: 0, goalReached: false, levelUp: null, unit: false });
    } else {
      const r = completeLesson(progress, { total, mistakes, combo: comboXp, course, lessonIndex }, at);
      commit(r.p);
      const c = courseById(course);
      setReward({ ...r.reward, hearts: 0, unit: !!c && unitComplete(r.p, course, courseLessons(c).length) });
    }
  }, [screen, progress, practice, test, course, solved, total, mistakes, comboXp, lessonIndex, commit]);

  // keyboard: Enter checks / continues, Esc closes (typing in the editor is left alone)
  useEffect(() => {
    if (screen !== "quiz") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) return;
      if (e.key === "Enter") (status === "idle" ? check : next)();
      else if (e.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, status, check, next, leave]);

  if (screen === "done" && test) {
    const level = levelFromScore(solved, total);
    return (
      <div className="lesson lesson--end">
        <div className="end">
          <img className="end__pose" src={pose(level === "builder" ? "pose-17-winner" : level === "some" ? "pose-02-happy" : "pose-10-wave")} alt="" />
          <h1 className="end__title">{t(`level.result.${level}`)}</h1>
          <p className="end__text">{t(`level.result.${level}.text`)}</p>
          <div className="end__stats">
            <div className="stat stat--acc">
              <span className="stat__label">{t("level.score")}</span>
              <span className="stat__value"><img src={icon("target")} alt="" width={30} height={30} /> {solved}/{total}</span>
            </div>
          </div>
        </div>
        <footer className="bottom bottom--plain">
          <button className="btn btn--wide" onClick={() => navigate("/learn")}>{t("level.start")}</button>
        </footer>
      </div>
    );
  }

  if (screen === "done" && step === "streak" && reward) {
    return (
      <StreakScreen
        streak={displayStreak(progress, now)}
        frozen={reward.frozen}
        freezesLeft={progress.freezes}
        onContinue={() => (reward.unit ? setStep("unit") : leave())}
      />
    );
  }
  if (screen === "done" && step === "unit") {
    return <UnitScreen course={course} onClaim={() => { commit(claimChest(progress, course)); leave(); }} />;
  }

  if (screen === "done") {
    const accuracy = Math.round((total / (total + mistakes)) * 100);
    const streak = displayStreak(progress, now);
    const proceed = () => (reward?.streakUp ? setStep("streak") : reward?.unit ? setStep("unit") : leave());
    return (
      <div className="lesson lesson--end">
        <div className="end">
          <img className="end__pose" src={pose("pose-03-celebrate")} alt="" />
          <h1 className="end__title">{t(practice ? "practice.done.title" : "lesson.done.title")}</h1>
          <p className="end__text">{t(practice ? "practice.done.text" : "lesson.done.text")}</p>
          <div className="end__stats">
            <div className="stat stat--xp">
              <span className="stat__label">{t("lesson.done.xp")}</span>
              <span className="stat__value"><img src={icon("xp-bolt")} alt="" width={30} height={30} /> {reward?.xp ?? 0}</span>
            </div>
            <div className="stat stat--acc">
              <span className="stat__label">{t("lesson.done.acc")}</span>
              <span className="stat__value"><img src={icon("target")} alt="" width={30} height={30} /> {accuracy}%</span>
            </div>
            {reward && reward.gems > 0 && (
              <div className="stat stat--gem">
                <span className="stat__label">{t("stat.gems")}</span>
                <span className="stat__value"><img src={icon("gem")} alt="" width={30} height={30} /> +{reward.gems}</span>
              </div>
            )}
            {reward && reward.hearts > 0 && (
              <div className="stat stat--heart">
                <span className="stat__label">{t("stat.hearts")}</span>
                <span className="stat__value"><img src={icon("heart-full")} alt="" width={30} height={30} /> +{reward.hearts}</span>
              </div>
            )}
          </div>
          {reward && reward.combo > 0 && <p className="note note--combo">{t("lesson.combo")} +{reward.combo} XP</p>}
          {reward?.goalReached && <p className="note note--goal">{t("lesson.goalReached", { n: 10 })}</p>}
          {reward?.levelUp && <p className="note note--level">{t("lesson.levelUp", { n: reward.levelUp, gems: 10 })}</p>}
          {reward?.streakUp && (
            <p className="streakup">
              <img src={icon("fire-ignite")} alt="" width={44} height={44} />
              {t("lesson.streakUp", { n: streak })}
            </p>
          )}
        </div>
        <footer className="bottom bottom--plain">
          <button className="btn btn--wide" onClick={proceed}>{t("lesson.done.next")}</button>
        </footer>
      </div>
    );
  }

  let outOfHearts: ReactNode = null;
  if (screen === "out") {
    const next = heartsNextIn(progress, tick);
    const canRefill = progress.gems >= SHOP.hearts.price;
    outOfHearts = (
      <div className="lesson lesson--end">
        <div className="end end--card">
          <img className="end__pose end__pose--small" src={icon("heart-broken")} alt="" />
          <h1 className="end__title">{t("lesson.out.title")}</h1>
          <p className="end__text">{t("lesson.out.text")}</p>
          {next > 0 && <p className="end__timer">{t("lesson.out.timer", { time: clock(next) })}</p>}
          <div className="end__buttons">
            <Link className="btn btn--block" to="/practice">{t("lesson.out.practice")}</Link>
            <button
              className="btn btn--block btn--secondary"
              disabled={!canRefill}
              onClick={() => {
                const r = buy(progress, "hearts", Date.now());
                if (r.ok) {
                  commit(r.p);
                  setScreen("quiz");
                  // what Continue still owed for the wrong answer that used up the last heart
                  if (status === "wrong") {
                    if (!isCode) {
                      setPos((p) => p + 1);
                      setReport(null);
                    }
                    setStatus("idle");
                  }
                }
              }}
            >
              {t("lesson.out.refill", { price: SHOP.hearts.price })}
            </button>
            <button className="btn btn--block btn--ghost" onClick={leave}>{t("lesson.out.quit")}</button>
          </div>
        </div>
        <img className="end__sad" src={pose("pose-05-sad")} alt="" />
      </div>
    );
    if (status === "idle") return outOfHearts; // no hearts on the way in: there is no quiz to keep yet
  }

  const wrongDetail = (): ReactNode => {
    switch (q.type) {
      case "gap":
        return <>{t("lesson.answerWas")} <code>{q.options[q.answer]}</code></>;
      case "bug":
        return <>{t("ex.bugAnswer", { n: q.bug + 1 })} <code>{q.fix.trim()}</code></>;
      case "blocks":
        return <>{t("ex.blocksAnswer")} <code>{q.pieces.join(" ")}</code></>;
      case "code":
        return <>{t("ex.codeNot")} {report?.detail}</>;
      default:
        return <>{t("lesson.answerWas")} <code>{pick(q.options[q.answer])}</code></>;
    }
  };

  const quiz = (
    <div className={`lesson lesson--${status} lesson--${q.type ?? "choice"}`} style={outOfHearts ? { display: "none" } : undefined}>
      <header className="lesson__top">
        <button className="lesson__close" onClick={leave} aria-label={t("lesson.close")}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
        </button>
        <div className="bar lesson__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={solved}>
          <div className="bar__fill" style={{ width: `${(((test ? pos + (status === "idle" ? 0 : 1) : solved)) / total) * 100}%` }} />
        </div>
        {!test && run >= 2 && <span className="combo" aria-live="polite">{t("lesson.comboBadge", { n: run })}</span>}
        {test ? <span className="pill pill--ghost">{pos + 1}/{total}</span> : (
          <span className="pill pill--heart" title={t("lesson.hearts")}>
            <img src={icon("heart-full")} alt="" width={30} height={30} />
            {progress.hearts}
          </span>
        )}
      </header>

      <main className="lesson__body">
        <Exercise key={pos} q={q} verdict={status} onReport={setReport} />
      </main>

      {status === "idle" ? (
        <footer className="bottom">
          {canSkip ? <button className="btn btn--secondary btn--small" onClick={skip}>{t("lesson.skip")}</button> : <span />}
          <button className="btn btn--small" disabled={!report?.ready} onClick={check}>{t("lesson.check")}</button>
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
                {wrongDetail()}
                <em>{pick(q.no)}</em>
              </span>
            )}
          </div>
          <button className={`btn btn--small${status === "wrong" ? " btn--red" : ""}`} onClick={next}>{t("lesson.continue")}</button>
        </footer>
      )}
    </div>
  );
  // the quiz stays mounted under the out-of-hearts screen, so a refill finds the typed code still there
  return <>{outOfHearts}{quiz}</>;
}
