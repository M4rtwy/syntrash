import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { icon, pose } from "../assets";
import { units } from "../data/course";
import { useI18n } from "../i18n/i18n";
import { useProgress } from "../state/progress";

const titleOf = (id: string) => {
  const key = id.split("#")[0];
  return units.flatMap((u) => u.lessons).includes(key) ? key : null;
};

export default function PracticeHome() {
  const { t } = useI18n();
  const { progress: p } = useProgress();
  const weak = [...new Set(p.mistakes.map(titleOf).filter((k): k is string => !!k))];
  const n = p.mistakes.length;
  return (
    <AppShell active="practice">
      <div className="page">
        <h1 className="page__title">{t("nav.practice")}</h1>
        <p className="page__sub">{t("practice.sub")}</p>
        <ul className="pcards">
          <li className="pcard">
            <img src={icon("heart-plus")} alt="" width={64} height={64} />
            <strong>{t("practice.mistakes")}</strong>
            <span>{n ? t("practice.mistakesText", { n }) : t("practice.noMistakes")}</span>
            {n > 0 ? <Link className="btn btn--small btn--secondary" to="/practice/mistakes">{t("practice.start")}</Link> : <span className="pcard__soon">✓</span>}
          </li>
          <li className="pcard">
            <img src={icon("brackets")} alt="" width={64} height={64} />
            <strong>{t("practice.sprint")}</strong>
            <span>{t("practice.sprintText")}</span>
            <Link className="btn btn--small btn--secondary" to="/practice/gaps">{t("practice.start")}</Link>
          </li>
          <li className="pcard">
            <img src={icon("timer")} alt="" width={64} height={64} />
            <strong>{t("practice.speed")}</strong>
            <span>{t("practice.speedText")}{p.bestSpeed > 0 ? ` ${t("speed.best", { n: p.bestSpeed })}` : ""}</span>
            <Link className="btn btn--small btn--secondary" to="/practice/speed">{t("practice.start")}</Link>
          </li>
        </ul>
        <h2 className="page__h2">{t("practice.weak")}</h2>
        {weak.length ? (
          <ul className="weak">{weak.map((k) => <li key={k}>{t(k)}</li>)}</ul>
        ) : (
          <p className="page__sub">{t("practice.noWeak")}</p>
        )}
        <img className="page__pose" src={pose("pose-15-reading")} alt="" />
      </div>
    </AppShell>
  );
}
