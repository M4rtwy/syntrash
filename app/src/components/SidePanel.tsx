import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";

const quests = [
  { icon: "xp-bolt", key: "quest.xp", pct: 50 },
  { icon: "fire-burning", key: "quest.streak", pct: 100 },
  { icon: "target", key: "quest.perfect", pct: 33 },
];

export function SidePanel() {
  const { t } = useI18n();
  return (
    <div className="side">
      <section className="card">
        <h3 className="card__title">{t("side.quests")}</h3>
        <ul className="quests">
          {quests.map((q) => (
            <li key={q.key} className="quest">
              <img src={icon(q.icon)} alt="" width={44} height={44} />
              <div className="quest__body">
                <span>{t(q.key)}</span>
                <div className="bar bar--small" role="progressbar" aria-valuenow={q.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="bar__fill" style={{ width: `${q.pct}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3 className="card__title">{t("side.leagues")}</h3>
        <div className="card__row">
          <img src={icon("league-shield")} alt="" width={56} height={56} />
          <p>{t("side.leaguesText")}</p>
        </div>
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
