import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { icon, pose } from "../assets";
import { pathOffsets, type Course } from "../data/course";
import { useI18n } from "../i18n/i18n";

type NodeState = "done" | "current" | "locked";

type Props = {
  course: Course;
  completed: number;
  onLesson: (title: string, state: NodeState, n: number, key: string) => void;
};

const nodeIcon = (state: NodeState, isChest: boolean) => {
  if (isChest) return state === "done" ? "chest-open" : "chest-closed";
  return { done: "node-done", current: "node-current", locked: "node-locked" }[state];
};

export function LessonPath({ course, completed, onLesson }: Props) {
  const { t } = useI18n();
  let index = 0;
  return (
    <div className="path">
      {course.units.map((unit, ui) => (
        <section key={unit.id} className="unit" aria-label={t(unit.titleKey)}>
          <header className={`unit__banner unit__banner--${unit.accent}`}>
            <div>
              <p className="unit__section">{t("unit.section", { s: 1, n: ui + 1 })}</p>
              <h2 className="unit__title">{t(unit.titleKey)}</h2>
            </div>
            <Link className="unit__guide" to={`/guide/${unit.id}`}>{t("unit.guide")}</Link>
          </header>
          <ol className="unit__nodes">
            {unit.lessons.map((key) => {
              const n = index++;
              const title = t(key);
              const isChest = false;
              const state: NodeState = n < completed ? "done" : n === completed ? "current" : "locked";
              const x = pathOffsets[n % pathOffsets.length];
              const aria = t(`node.aria.${state === "current" ? "start" : state}`, { title });
              return (
                <li key={`${unit.id}-${key}`} className={`node${x < 0 ? " node--flip" : ""}`} style={{ "--x": `${x}px` } as CSSProperties}>
                  <button
                    className={`node__btn node__btn--${state}${isChest ? " node__btn--chest" : ""}`}
                    aria-label={aria}
                    onClick={() => onLesson(title, state, n, key)}
                  >
                    <img src={icon(nodeIcon(state, isChest))} alt="" />
                  </button>
                  {state === "current" && (
                    <>
                      <span className="node__start">{t("node.start")}</span>
                      <img className="node__mascot" src={pose("pose-10-wave")} alt="" />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <p className="path__soon">{t("path.soon")}</p>
    </div>
  );
}
