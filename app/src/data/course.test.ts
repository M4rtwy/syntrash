// Every written lesson is on a course path and its answer keys point somewhere.
// Run with: node --experimental-strip-types src/data/course.test.ts
import assert from "node:assert/strict";
import { courseOfLesson } from "./course.ts";
import { lessonQuestions } from "./lessons.ts";

for (const [key, list] of Object.entries(lessonQuestions)) {
  assert.ok(courseOfLesson(key), `${key} is written but in no course`);
  for (const [i, q] of list.entries()) {
    const at = `${key}#${i}`;
    if (q.type === "bug") assert.ok(q.lines[q.bug] !== undefined && q.lines[q.bug] !== q.fix, at);
    else if (q.type !== "blocks" && q.type !== "code") {
      assert.ok(q.options[q.answer] !== undefined, at);
      // "<___>" already has the brackets: an option with its own would show as "<<li>>"
      if (q.code?.includes("<___>")) for (const o of q.options) assert.ok(typeof o !== "string" || !o.startsWith("<"), `${at}: ${o}`);
    }
  }
}
console.log("courses: all checks passed");
