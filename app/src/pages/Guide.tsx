import { Navigate, useNavigate, useParams } from "react-router-dom";
import { icon, pose } from "../assets";
import { courseLessons, courseOfLesson, units } from "../data/course";
import { lessonQuestions } from "../data/lessons";
import { Code } from "../components/exercises";
import { useI18n } from "../i18n/i18n";
import { completedIn } from "../state/game";
import { useProgress } from "../state/progress";

const SAMPLE: Record<number, string> = {
  1: "<h1>My first page</h1>\n<p>Hello, trash!</p>",
  2: "h1 {\n  color: lime;\n}",
  3: "<?php\n  echo \"Hello, trash!\";\n?>",
};

export default function Guide() {
  const { unit } = useParams();
  const id = Number(unit);
  const u = units.find((x) => x.id === id);
  const { t } = useI18n();
  const navigate = useNavigate();
  const { progress } = useProgress();
  if (!u) return <Navigate to="/learn" replace />;
  // start the lesson of this unit that is next, when it is open and written
  const course = courseOfLesson(u.lessons[0])!;
  const lessons = courseLessons(course);
  const done = completedIn(progress, course.id);
  const target = Math.min(done, lessons.length - 1);
  const startable = u.lessons.includes(lessons[target]) && !!lessonQuestions[lessons[target]];
  return (
    <div className="lesson">
      <header className="lesson__top">
        <button className="lesson__close" onClick={() => navigate("/learn")} aria-label={t("lesson.close")}>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
        </button>
        <div className="bar lesson__bar"><div className="bar__fill" style={{ width: 0 }} /></div>
        <span className="pill pill--heart"><img src={icon("heart-full")} alt="" width={30} height={30} />{progress.hearts}</span>
      </header>
      <main className="lesson__body guide">
        <div>
          <h1 className="guide__title">{t(u.titleKey)}</h1>
          <p className="guide__text">{t(`guide.${u.id}.text`)}</p>
          <Code text={SAMPLE[u.id]} />
          <p className="tip tip--good"><img src={icon("hint")} alt="" width={30} height={30} />{t(`guide.${u.id}.tip1`)}</p>
          <p className="tip tip--bad"><img src={icon("bug")} alt="" width={30} height={30} />{t(`guide.${u.id}.tip2`)}</p>
        </div>
        <img className="guide__pose" src={pose("pose-15-reading")} alt="" />
      </main>
      <footer className="bottom bottom--plain">
        <button className="btn btn--wide" disabled={!startable} onClick={() => navigate(`/lesson/${lessons[target]}`)}>{t(startable ? "guide.start" : "status.soon")}</button>
      </footer>
    </div>
  );
}
