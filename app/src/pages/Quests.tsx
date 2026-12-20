import { AppShell } from "../components/AppShell";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { claimMonthly, claimQuest, dailyQuests, MONTHLY_GOAL, MONTHLY_REWARD, questDone } from "../state/game";
import { useProgress } from "../state/progress";

export default function Quests() {
  const { t, lang } = useI18n();
  const { progress: p, commit } = useProgress();
  const monthDone = p.month.lessons >= MONTHLY_GOAL;
  const month = new Date().toLocaleString(lang, { month: "long" });
  return (
    <AppShell
      active="quests"
      rail={
        <section className="card">
          <h3 className="card__title">{t("side.raccoon")}</h3>
          <div className="card__row">
            <img src={icon("raccoon-face")} alt="" width={56} height={56} />
            <p>{t("quests.raccoon")}</p>
          </div>
        </section>
      }
    >
      <div className="page">
        <h1 className="page__title">{t("nav.quests")}</h1>
        <p className="page__sub">{t("quests.sub")}</p>

        <section className="monthly">
          <img src={icon(p.month.claimed ? "chest-open" : "chest-closed")} alt="" width={96} height={96} />
          <div className="monthly__body">
            <span className="monthly__label">{t("quests.monthly", { month })}</span>
            <h2>{t("quests.bugHunter")}</h2>
            <p>{t("quests.bugHunterText", { n: MONTHLY_GOAL })}</p>
            <div className="bar bar--dark" role="progressbar" aria-valuenow={Math.min(p.month.lessons, MONTHLY_GOAL)} aria-valuemin={0} aria-valuemax={MONTHLY_GOAL}>
              <div className="bar__fill" style={{ width: `${(Math.min(p.month.lessons, MONTHLY_GOAL) / MONTHLY_GOAL) * 100}%` }} />
            </div>
          </div>
          {monthDone && !p.month.claimed && (
            <button className="btn btn--small" onClick={() => commit(claimMonthly(p))}>{t("quests.claim", { n: MONTHLY_REWARD })}</button>
          )}
          {p.month.claimed && <span className="monthly__done">{t("quests.claimed")}</span>}
        </section>

        <h2 className="page__h2">{t("quests.daily")}</h2>
        <ul className="qlist">
          {dailyQuests(p).map((q) => (
            <li key={q.id} className={`qrow${q.claimed ? " qrow--claimed" : ""}`}>
              <img src={icon(q.icon)} alt="" width={52} height={52} />
              <div className="qrow__body">
                <strong>{t(`quest.${q.id}`, { n: q.goal })}</strong>
                <div className="qrow__bar">
                  <div className="bar bar--small" role="progressbar" aria-valuenow={q.value} aria-valuemin={0} aria-valuemax={q.goal}>
                    <div className="bar__fill" style={{ width: `${(q.value / q.goal) * 100}%` }} />
                  </div>
                  <span>{q.value}/{q.goal}</span>
                </div>
              </div>
              {questDone(q) && !q.claimed ? (
                <button className="btn btn--small" onClick={() => commit(claimQuest(p, q.id))}>{t("quests.claim", { n: q.reward })}</button>
              ) : (
                <span className="qrow__reward">
                  <img src={icon("gem")} alt="" width={36} height={36} /> {q.claimed ? "✓" : q.reward}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
