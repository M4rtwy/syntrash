import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { accountLevel, achievements, displayStreak, LEAGUES } from "../state/game";
import { courseById } from "../data/course";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/progress";

export default function Profile() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { progress: p, now } = useProgress();
  const lvl = accountLevel(p.xp);
  const course = courseById(p.course);
  const level = course ? p.levels[course.id] : undefined;
  const joined = new Date(p.joined + "T12:00:00").toLocaleDateString(lang, { month: "long", year: "numeric" });
  const stats = [
    { icon: "fire-burning", value: displayStreak(p, now), label: t("profile.streak") },
    { icon: "xp-bolt", value: p.xp.toLocaleString(lang), label: t("profile.xp") },
    { icon: ["medal-bronze", "medal-silver", "medal-gold", "gem"][p.league], value: t(`league.short.${LEAGUES[p.league]}`), label: t("profile.league") },
    { icon: "calendar-check", value: p.daysLearned, label: t("profile.days") },
    { icon: "gem", value: p.gems, label: t("stat.gems") },
    { icon: "fire-big", value: p.longest, label: t("profile.longest") },
  ];
  return (
    <AppShell
      active="profile"
      rail={
        <section className="card">
          <h3 className="card__title">{t("profile.friends")}</h3>
          <div className="card__row">
            <img src={icon("friends")} alt="" width={56} height={56} />
            <p>{t("profile.friendsText")}</p>
          </div>
        </section>
      }
    >
      <div className="page">
        <header className="phead">
          <span className="phead__avatar"><img src={icon("raccoon-face")} alt="" width={120} height={120} /></span>
          <div>
            <h1 className="page__title">{user?.name}</h1>
            <p className="page__sub">{t("profile.joined", { date: joined })}</p>
            <div className="xplevel">
              <strong>{t("profile.level", { n: lvl.level })}</strong>
              <div className="bar bar--small" role="progressbar" aria-valuenow={lvl.into} aria-valuemin={0} aria-valuemax={lvl.need}><div className="bar__fill" style={{ width: `${(lvl.into / lvl.need) * 100}%` }} /></div>
              <span>{t("profile.levelNext", { x: lvl.need - lvl.into, n: lvl.level + 1 })}</span>
            </div>
            {course && level && <p className="phead__learning">{t("profile.learning", { course: t(course.nameKey), level: t(`level.label.${level}`) })}</p>}
          </div>
        </header>
        <Link className="btn btn--secondary btn--small profile__more" to="/settings">
          <img src={icon("gear")} alt="" width={24} height={24} />
          {t("nav.more")}
        </Link>
        <ul className="pstats">
          {stats.map((s) => (
            <li key={s.label} className="pstat">
              <img src={icon(s.icon)} alt="" width={40} height={40} />
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
        <h2 className="page__h2">{t("profile.achievements")}</h2>
        <ul className="ach">
          {achievements(p).map((a) => (
            <li key={a.id} className={`ach__item${a.done ? "" : " ach__item--locked"}`} title={t(`ach.${a.id}`)}>
              <img src={icon(a.icon)} alt="" width={72} height={72} />
              <span>{t(`ach.${a.id}`)}</span>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
