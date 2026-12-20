import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { brand, pose } from "../assets";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";
import { GOALS } from "../state/game";
import { useProgress } from "../state/progress";

/** "What's your daily goal?" Asked once, after the level; it can be changed in the settings. */
export default function Goal() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { progress, commit } = useProgress();
  const [sel, setSel] = useState<5 | 10 | 15 | 20>(progress.settings.goal);
  return (
    <div className="onboard">
      <header className="onboard__top">
        <Link to="/" className="onboard__logo"><img src={brand("syntrash-logo-on-dark")} alt="Syntrash" /></Link>
        <LanguageSwitch />
      </header>
      <main className="onboard__body onboard__body--narrow">
        <h1 className="onboard__title">{t("goal.title")}</h1>
        <p className="onboard__sub">{t("goal.sub")}</p>
        <ul className="lvlist" role="radiogroup">
          {GOALS.map((g) => (
            <li key={g}>
              <button className={`lvl lvl--row${sel === g ? " lvl--on" : ""}`} role="radio" aria-checked={sel === g} onClick={() => setSel(g)}>
                <strong>{t("goal.perDay", { n: g })}</strong>
                <em>{t(`goal.${g}`)}</em>
              </button>
            </li>
          ))}
        </ul>
        <div className="onboard__foot onboard__foot--center">
          <div className="say-row">
            <img src={pose("pose-06-angry")} alt="" />
            <p className="say">{t(`goal.say${sel}`)}</p>
          </div>
          <button
            className="btn btn--wide"
            onClick={() => {
              commit({ ...progress, settings: { ...progress.settings, goal: sel, goalSet: true } });
              navigate("/learn");
            }}
          >
            {t("courses.continue")}
          </button>
        </div>
      </main>
    </div>
  );
}
