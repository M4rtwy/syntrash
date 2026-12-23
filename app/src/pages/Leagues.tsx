import { AppShell } from "../components/AppShell";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { dayOf, daysBetween, LEAGUES, standings, weekStart } from "../state/game";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/progress";

const MEDALS = ["medal-bronze", "medal-silver", "medal-gold", "gem"];
const COLORS = ["#ff8a1f", "#8c94a8", "#ffd23f", "#5ab8ff", "#a6f434", "#ff7aa8", "#ff4d5e"];

export default function Leagues() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { progress: p, now } = useProgress();
  const list = standings(p, now);
  const you = list.find((x) => x.you)!;
  const top = list.slice(0, 7);
  const showYou = you.rank > 7;
  const day = dayOf(now);
  const daysLeft = 7 - daysBetween(weekStart(day), day);
  const nextLeague = LEAGUES[Math.min(p.league + 1, LEAGUES.length - 1)];
  const Row = ({ x }: { x: (typeof list)[number] }) => {
    const name = x.you ? user?.name ?? "you" : x.name;
    return (
      <li className={`lrow${x.you ? " lrow--you" : ""}${x.rank <= 10 ? " lrow--promo" : ""}`}>
        <span className="lrow__rank">{x.rank}</span>
        <span className="lrow__avatar" style={{ background: x.you ? "var(--lime)" : COLORS[name.length % COLORS.length] }}>{name[0]?.toUpperCase()}</span>
        <span className="lrow__name">
          <span className="lrow__nametext">{name}</span>
          {x.you && <span className="lrow__suffix"> ({t("league.you")})</span>}
        </span>
        <span className="lrow__xp">{x.xp} XP</span>
      </li>
    );
  };
  return (
    <AppShell
      active="leagues"
      rail={
        <section className="card">
          <h3 className="card__title">{t("league.yourWeek")}</h3>
          <div className="card__row">
            <img src={icon("trophy")} alt="" width={56} height={56} />
            <p>{t("league.rank", { rank: you.rank, total: list.length, xp: p.week.xp })}</p>
          </div>
        </section>
      }
    >
      <div className="page page--center">
        <img src={icon(MEDALS[p.league])} alt="" width={96} height={96} />
        <h1 className="page__title">{t(`league.${LEAGUES[p.league]}`)}</h1>
        <p className="page__sub">{t(p.league >= LEAGUES.length - 1 ? "league.topTier" : "league.promote", { next: t(`league.${nextLeague}`), days: daysLeft })}</p>
        {p.leagueResult === "up" && <p className="league__note league__note--up">{t("league.movedUp")}</p>}
        {p.leagueResult === "down" && <p className="league__note league__note--down">{t("league.movedDown")}</p>}
        <p className="promo"><img src={icon("rank-up")} alt="" width={24} height={24} /> {t("league.zone")}</p>
        <ol className="llist">
          {top.map((x) => <Row key={x.rank} x={x} />)}
          {showYou && <li className="lrow__gap" aria-hidden="true">···</li>}
          {showYou && <Row x={you} />}
        </ol>
        <p className="league__demo">{t("league.demo")}</p>
      </div>
    </AppShell>
  );
}
