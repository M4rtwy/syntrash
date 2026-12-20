import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { brand, icon, pose } from "../assets";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { courseById } from "../data/course";
import { useI18n } from "../i18n/i18n";
import { selectCourse, setLevel, type Level as LevelId } from "../state/game";
import { useProgress } from "../state/progress";

const OPTIONS: { id: LevelId | "test"; bars: number }[] = [
  { id: "new", bars: 1 },
  { id: "some", bars: 2 },
  { id: "builder", bars: 3 },
  { id: "test", bars: 0 },
];

function Bars({ n }: { n: number }) {
  return (
    <svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i * 12} y={20 - i * 8} width="9" height={10 + i * 8} rx="2" fill={i < n ? "#a6f434" : "#34344a"} />
      ))}
    </svg>
  );
}

/** "How much do you know?" Three honest answers, or a short quiz that finds out. */
export default function Level() {
  const { course: id } = useParams();
  const course = courseById(id);
  const { t } = useI18n();
  const navigate = useNavigate();
  const { progress, commit } = useProgress();
  const [sel, setSel] = useState<LevelId | "test">("test");
  if (!course) return <Navigate to="/courses" replace />;
  const go = () => {
    if (sel === "test") return navigate(`/placement/${course.id}`);
    commit(setLevel(selectCourse(progress, course.id), course.id, sel));
    navigate("/learn");
  };
  return (
    <div className="onboard">
      <header className="onboard__top">
        <Link to="/courses" className="onboard__logo" aria-label={t("courses.close")}>
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>
        <LanguageSwitch />
      </header>
      <main className="onboard__body onboard__body--narrow">
        <h1 className="onboard__title">{t("level.title")}</h1>
        <p className="onboard__sub">{t("level.sub")} <b>{t(course.nameKey)}</b></p>
        <ul className="lvlist" role="radiogroup">
          {OPTIONS.map((o) => (
            <li key={o.id}>
              <button className={`lvl${sel === o.id ? " lvl--on" : ""}`} role="radio" aria-checked={sel === o.id} onClick={() => setSel(o.id)}>
                {o.id === "test" ? <img src={icon("target")} alt="" width={34} height={34} /> : <Bars n={o.bars} />}
                <span>
                  <strong>{t(`level.${o.id}`)}</strong>
                  <em>{t(`level.${o.id}.text`)}</em>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="onboard__foot onboard__foot--center">
          <img className="onboard__pose" src={pose("pose-01-idle")} alt="" />
          <button className="btn btn--wide" onClick={go}>{t("courses.continue")}</button>
        </div>
      </main>
    </div>
  );
}
