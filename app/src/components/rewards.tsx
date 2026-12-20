import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { icon, pose } from "../assets";
import { courseById, courseLessons, courses } from "../data/course";
import { lessonQuestions } from "../data/lessons";
import { useI18n } from "../i18n/i18n";
import { completedIn, dayOf, repairCost, repairStreak, resetStreak, streakAtRisk, streakLost, weekDays, type DayState } from "../state/game";
import { useProgress } from "../state/progress";
import { play } from "../state/sound";

const DAY_ICON: Partial<Record<DayState, string>> = { done: "day-done", frozen: "day-frozen", missed: "day-missed" };

/** Monday to Sunday, with what happened on each day. */
export function WeekRow() {
  const { t } = useI18n();
  const { progress, now } = useProgress();
  const letters = t("week.letters");
  return (
    <ol className="week" aria-label={t("week.label")}>
      {weekDays(progress, now).map((d, i) => (
        <li key={d.day} className={`week__day week__day--${d.state}`}>
          <span>{letters[i]}</span>
          {DAY_ICON[d.state] ? <img src={icon(DAY_ICON[d.state]!)} alt="" width={44} height={44} /> : <i className="week__ring" />}
        </li>
      ))}
    </ol>
  );
}

/** After the first lesson of the day: the streak grows, or a freeze saved it. */
export function StreakScreen({ streak, frozen, freezesLeft, onContinue }: { streak: number; frozen: number; freezesLeft: number; onContinue: () => void }) {
  const { t } = useI18n();
  useEffect(() => play("streak"), []);
  return (
    <div className="lesson lesson--end">
      <div className="end">
        <img className="streakflame" src={icon(frozen ? "fire-frozen" : "fire-big")} alt="" />
        <h1 className={`end__title end__title--streak${frozen ? " end__title--frozen" : ""}`}>{frozen ? t("streak.frozenTitle") : t("streak.title", { n: streak })}</h1>
        <p className="end__text">{frozen ? t("streak.frozenSub", { n: streak }) : t("streak.sub")}</p>
        <WeekRow />
        {frozen > 0 && (
          <div className="freezecard">
            <img src={icon("streak-freeze")} alt="" width={40} height={40} />
            <div>
              <strong>{t("streak.freezeUsed")}</strong>
              <span>{t("streak.freezesLeft", { n: freezesLeft })}</span>
            </div>
          </div>
        )}
      </div>
      <footer className="bottom bottom--plain">
        <button className="btn btn--wide" onClick={onContinue}>{t("streak.cont")}</button>
      </footer>
    </div>
  );
}

/** A course is finished: the crown, the stars, the chest. */
export function UnitScreen({ course, onClaim }: { course: string; onClaim: () => void }) {
  const { t } = useI18n();
  const c = courseById(course);
  useEffect(() => play("levelup"), []);
  if (!c) return null;
  return (
    <div className="lesson lesson--end">
      <div className="end">
        <img className="crown" src={icon("crown")} alt="" />
        <h1 className="end__title end__title--gold">{t("unit.complete", { name: t(c.nameKey) })}</h1>
        <p className="end__text">{t("unit.sub")}</p>
        <ul className="stars">
          {courseLessons(c).map((k) => (
            <li key={k}><img src={icon("stars-3")} alt="" width={64} height={64} /><span>{t(k)}</span></li>
          ))}
        </ul>
        <img className="chestimg" src={icon("chest-open")} alt="" width={96} height={96} />
      </div>
      <footer className="bottom bottom--plain">
        <button className="btn btn--wide" onClick={onClaim}>{t("unit.claim", { n: 50 })}</button>
      </footer>
    </div>
  );
}

/** On the path: a lost streak (repair it or start again) and the evening warning. */
export function StreakOverlays() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { progress: p, now, commit } = useProgress();
  const [later, setLater] = useState(() => sessionStorage.getItem("syntrash.riskLater") === dayOf(now));
  const lost = streakLost(p, now);

  if (lost) {
    const cost = repairCost(lost);
    return (
      <div className="overlay overlay--full" role="dialog" aria-modal="true" aria-label={t("streak.lostTitle", { n: lost })}>
        <img className="streakflame" src={icon("fire-broken")} alt="" />
        <h1 className="end__title">{t("streak.lostTitle", { n: lost })}</h1>
        <p className="end__text">{t("streak.lostSub")}</p>
        <WeekRow />
        <img className="overlay__pose" src={pose("pose-05-sad")} alt="" />
        <div className="overlay__buttons">
          <button className="btn" onClick={() => commit(resetStreak(p))}>{t("streak.new")}</button>
          <button className="btn btn--gem" disabled={p.gems < cost} onClick={() => { const r = repairStreak(p, now); if (r.ok) commit(r.p); }}>
            <img src={icon("gem")} alt="" width={26} height={26} /> {t("streak.repair", { cost })}
          </button>
        </div>
      </div>
    );
  }

  if (streakAtRisk(p, now) && !later) {
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const hours = Math.max(1, Math.ceil((midnight.getTime() - now) / 3600000));
    const course = courseById(p.course) ?? courses[0];
    const lessons = courseLessons(course);
    const target = lessons[Math.min(completedIn(p, course.id), lessons.length - 1)];
    return (
      <div className="overlay" role="dialog" aria-modal="true" aria-label={t("streak.riskTitle")}>
        <div className="modal">
          <img className="modal__icon" src={icon("fire-risk")} alt="" width={96} height={96} />
          <h2>{t("streak.riskTitle")}</h2>
          <p>{t("streak.riskText", { h: hours, n: p.streak })}</p>
          <button className="btn btn--block" onClick={() => lessonQuestions[target] && navigate(`/lesson/${target}`)}>{t("streak.doLesson")}</button>
          <button
            className="btn btn--block btn--secondary"
            onClick={() => {
              sessionStorage.setItem("syntrash.riskLater", dayOf(now));
              setLater(true);
            }}
          >
            {t("streak.later")}
          </button>
        </div>
      </div>
    );
  }
  return null;
}

/** A ring that fills as the day's goal gets closer. */
export function GoalRing({ value, max, size = 64 }: { value: number; max: number; size?: number }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const share = Math.min(1, value / max);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${value}/${max}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={share >= 1 ? "var(--yellow)" : "var(--lime)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - share)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <image href={icon("xp-bolt")} x={size / 2 - 14} y={size / 2 - 14} width="28" height="28" />
    </svg>
  );
}
