import type { CSSProperties } from "react";
import { icon, pose } from "../assets";
import { pathOffsets, units } from "../data/course";

type NodeState = "done" | "current" | "locked";

type Props = {
  completed: number;
  onLesson: (title: string, state: NodeState) => void;
};

const nodeIcon = (state: NodeState, isChest: boolean) => {
  if (isChest) return state === "done" ? "chest-open" : "chest-closed";
  return { done: "node-done", current: "node-current", locked: "node-locked" }[state];
};

export function LessonPath({ completed, onLesson }: Props) {
  let index = 0;
  return (
    <div className="path">
      {units.map((unit) => (
        <section key={unit.id} className="unit" aria-label={unit.title}>
          <header className={`unit__banner unit__banner--${unit.accent}`}>
            <div>
              <p className="unit__section">{unit.section}</p>
              <h2 className="unit__title">{unit.title}</h2>
            </div>
            <button className="unit__guide">Guide</button>
          </header>
          <ol className="unit__nodes">
            {unit.lessons.map((title, i) => {
              const n = index++;
              const isChest = i === unit.lessons.length - 1;
              const state: NodeState = n < completed ? "done" : n === completed ? "current" : "locked";
              const x = pathOffsets[n % pathOffsets.length];
              return (
                <li key={title} className={`node${x < 0 ? " node--flip" : ""}`} style={{ "--x": `${x}px` } as CSSProperties}>
                  <button
                    className={`node__btn node__btn--${state}${isChest ? " node__btn--chest" : ""}`}
                    aria-label={`${title}, ${state === "done" ? "done" : state === "current" ? "start" : "locked"}`}
                    onClick={() => onLesson(title, state)}
                  >
                    <img src={icon(nodeIcon(state, isChest))} alt="" />
                  </button>
                  {state === "current" && (
                    <>
                      <span className="node__start">Start</span>
                      <img className="node__mascot" src={pose("pose-10-wave")} alt="" />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
