import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { courseLessons, courses, type Course } from "../data/course";
import { useI18n } from "../i18n/i18n";
import { completedIn, selectCourse } from "../state/game";
import { useProgress } from "../state/progress";

export function CourseBadge({ course, size = 44 }: { course: Course; size?: number }) {
  return (
    <span className="cbadge" style={{ width: size, height: size, background: course.color, fontSize: size * 0.36 }} aria-hidden="true">
      {course.sym}
    </span>
  );
}

/** The current course on top of the path; opens the list of courses with how far each one is. */
export function CourseSwitcher({ current }: { current: Course }) {
  const { t } = useI18n();
  const { progress, commit } = useProgress();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const pct = (c: Course) => Math.round((completedIn(progress, c.id) / courseLessons(c).length) * 100);
  return (
    <div className="switcher">
      <button className="switcher__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <CourseBadge course={current} size={36} />
        <span>{t(current.nameKey)}</span>
        <span className="switcher__caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="switcher__panel" role="menu">
          <h3>{t("switcher.title")}</h3>
          {courses.map((c) => (
            <button
              key={c.id}
              role="menuitem"
              className={`switcher__row${c.id === current.id ? " switcher__row--on" : ""}`}
              onClick={() => {
                setOpen(false);
                if (!progress.levels[c.id]) {
                  commit(selectCourse(progress, c.id));
                  navigate(`/level/${c.id}`);
                } else commit(selectCourse(progress, c.id));
              }}
            >
              <CourseBadge course={c} size={40} />
              <span className="switcher__name">{t(c.nameKey)}</span>
              <span className="switcher__bar"><span style={{ width: `${pct(c)}%` }} /></span>
              <span className="switcher__pct">{pct(c)}%</span>
            </button>
          ))}
          <Link className="switcher__add" to="/courses">{t("switcher.add")}</Link>
        </div>
      )}
    </div>
  );
}
