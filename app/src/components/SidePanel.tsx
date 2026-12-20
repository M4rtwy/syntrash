import { Link } from "react-router-dom";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { dailyGoalXp, dailyQuests, standings } from "../state/game";
import { GoalRing } from "./rewards";
import { useProgress } from "../state/progress";

export function SidePanel() {
  const { t } = useI18n();
  const { progress: p, now } = useProgress();
  const quests = dailyQuests(p);
  const you = standings(p, now).find((x) => x.you)!;
  return (
    <div className="side">
      <section className="card">
        <h3 className="card__title">{t("side.goal")}</h3>
        <div className="card__row">
          <GoalRing value={p.daily.xp} max={dailyGoalXp(p)} />
          <p>{t("side.goalText", { xp: Math.min(p.daily.xp, 9999), goal: dailyGoalXp(p) })}</p>
        </div>
      </section>

      <section className="card">
        <h3 className="card__title">{t("side.quests")}</h3>
        <ul className="quests">
          {quests.map((q) => (
            <li key={q.id} className="quest">
              <img src={icon(q.icon)} alt="" width={44} height={44} />
              <div className="quest__body">
                <span>{t(`quest.${q.id}`, { n: q.goal })}</span>
                <div className="bar bar--small" role="progressbar" aria-valuenow={q.value} aria-valuemin={0} aria-valuemax={q.goal}>
                  <div className="bar__fill" style={{ width: `${(q.value / q.goal) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link className="card__link" to="/quests">{t("side.allQuests")}</Link>
      </section>

      <section className="card">
        <h3 className="card__title">{t("side.leagues")}</h3>
        <div className="card__row">
          <img src={icon(["medal-bronze", "medal-silver", "medal-gold", "gem"][p.league])} alt="" width={56} height={56} />
          <p>{t("side.leaguesText", { rank: you.rank, xp: p.week.xp })}</p>
        </div>
        <Link className="card__link" to="/leagues">{t("side.openLeague")}</Link>
      </section>

      <section className="card">
        <h3 className="card__title">{t("side.raccoon")}</h3>
        <div className="card__row">
          <img src={icon("raccoon-face")} alt="" width={56} height={56} />
          <p>
            <code>&lt;h1&gt;</code> {t("side.raccoonText")}
          </p>
        </div>
      </section>
    </div>
  );
}
