import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { brand, pose } from "../assets";
import { CourseBadge } from "../components/CourseSwitcher";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { courseById, courseLessons, courses, soonCourses } from "../data/course";
import { useI18n } from "../i18n/i18n";
import { selectCourse } from "../state/game";
import { useProgress } from "../state/progress";

/** "What do you want to learn?": the first screen after login, and the "+ Add a course" screen later. */
export default function Courses() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { progress, commit } = useProgress();
  const [sel, setSel] = useState<string | null>(courseById(progress.course)?.id ?? null);
  const hasCourse = !!courseById(progress.course);
  const go = () => {
    if (!sel) return;
    commit(selectCourse(progress, sel));
    navigate(progress.levels[sel] ? "/learn" : `/level/${sel}`);
  };
  return (
    <div className="onboard">
      <header className="onboard__top">
        <Link to={hasCourse ? "/learn" : "/"} className="onboard__logo" aria-label={t("courses.close")}>
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>
        <LanguageSwitch />
      </header>
      <main className="onboard__body">
        <h1 className="onboard__title">{t("courses.title")}</h1>
        <p className="onboard__sub">{t("courses.sub")}</p>
        <ul className="cgrid">
          {courses.map((c) => (
            <li key={c.id}>
              <button className={`ccard${sel === c.id ? " ccard--on" : ""}`} aria-pressed={sel === c.id} onClick={() => setSel(c.id)}>
                <CourseBadge course={c} size={56} />
                <strong>{t(c.nameKey)}</strong>
                <span>{t("courses.lessons", { n: courseLessons(c).length })}</span>
              </button>
            </li>
          ))}
          {soonCourses.map((c) => (
            <li key={c.id}>
              <div className="ccard ccard--soon" aria-disabled="true">
                <span className="cbadge cbadge--soon" style={{ width: 56, height: 56, fontSize: 20 }}>{c.sym}</span>
                <strong>{t(c.nameKey)}</strong>
                <span>{t("status.soon")}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="onboard__foot">
          <div className="say-row">
            <img src={pose("pose-08-thinking")} alt="" />
            {sel && <p className="say">{t(`courses.say.${sel}`)}</p>}
          </div>
          <button className="btn btn--wide" disabled={!sel} onClick={go}>{t("courses.continue")}</button>
        </div>
      </main>
    </div>
  );
}
