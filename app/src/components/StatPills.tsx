import { Link } from "react-router-dom";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { displayStreak, heartsNextIn, practicedToday } from "../state/game";
import { clock, useClock, useProgress } from "../state/progress";

export function StatPills() {
  const { t } = useI18n();
  const { progress: p, now } = useProgress();
  const tick = useClock();
  const next = heartsNextIn(p, tick);
  const streak = displayStreak(p, now);
  return (
    <div className="pills" aria-label={t("app.stats")}>
      <Link to="/profile" className="pill pill--fire" title={t("stat.streak")}>
        <img src={icon(streak > 0 && practicedToday(p, now) ? "fire-burning" : "fire-gray")} alt="" width={34} height={34} />
        {streak}
      </Link>
      <Link to="/shop" className="pill pill--gem" title={t("stat.gems")}>
        <img src={icon("gem")} alt="" width={34} height={34} />
        {p.gems}
      </Link>
      <Link to="/shop" className="pill pill--heart" title={next ? t("stat.heartIn", { time: clock(next) }) : t("stat.hearts")}>
        <img src={icon(p.hearts > 0 ? "heart-full" : "heart-empty")} alt="" width={34} height={34} />
        {p.hearts}
      </Link>
    </div>
  );
}
