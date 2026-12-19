export type Unit = {
  id: number;
  accent: "lime" | "blue" | "pink";
  /** Translation key of the unit title. */
  titleKey: string;
  /** Translation keys of the lessons (the last one is the unit chest). */
  lessons: string[];
};

export const units: Unit[] = [
  {
    id: 1,
    accent: "lime",
    titleKey: "unit.html",
    lessons: ["lesson.html.firstTag", "lesson.html.headings", "lesson.html.paragraphs", "lesson.html.lists", "lesson.html.links", "lesson.chest"],
  },
  {
    id: 2,
    accent: "blue",
    titleKey: "unit.css",
    lessons: ["lesson.css.selectors", "lesson.css.colors", "lesson.css.fonts", "lesson.css.box", "lesson.css.spacing", "lesson.chest"],
  },
  {
    id: 3,
    accent: "pink",
    titleKey: "unit.php",
    lessons: ["lesson.php.hello", "lesson.php.variables", "lesson.php.conditions", "lesson.php.loops", "lesson.php.functions", "lesson.chest"],
  },
];

/** Horizontal wiggle of the lesson path, in px. */
export const pathOffsets = [0, 70, 110, 70, 0, -70, -110, -70];
