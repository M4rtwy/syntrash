import { lessonQuestions, type Choice } from "./lessons";
import { placement } from "./placement";

/**
 * Every written multiple choice question, each of them once, in a random order.
 * The placement quiz repeats some lesson questions, and without those the courses alone do not fill a round.
 */
export function speedPool(): Choice[] {
  const written = [...Object.values(lessonQuestions), ...Object.values(placement)].flat();
  const choices = written.filter((q): q is Choice => !q.type || q.type === "choice");
  const all = [...new Map(choices.map((q) => [q.q.en, q])).values()];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
