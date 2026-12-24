export type Unit = {
  id: number;
  accent: "lime" | "blue" | "pink";
  /** Translation key of the unit title. */
  titleKey: string;
  /** Translation keys of the lessons. */
  lessons: string[];
};

export type Course = {
  id: string;
  /** The little symbol on the course card. */
  sym: string;
  color: string;
  nameKey: string;
  units: Unit[];
};

/** HTML has five lessons, CSS and PHP one each for now; the rest of those courses is still to be written. */
export const courses: Course[] = [
  { id: "html", sym: "</>", color: "var(--orange)", nameKey: "course.html", units: [{ id: 1, accent: "lime", titleKey: "unit.html", lessons: ["lesson.html.firstTag", "lesson.html.headings", "lesson.html.paragraphs", "lesson.html.lists", "lesson.html.links"] }] },
  { id: "css", sym: "{ }", color: "var(--blue)", nameKey: "course.css", units: [{ id: 2, accent: "blue", titleKey: "unit.css", lessons: ["lesson.css.colors"] }] },
  { id: "php", sym: "php", color: "var(--pink)", nameKey: "course.php", units: [{ id: 3, accent: "pink", titleKey: "unit.php", lessons: ["lesson.php.hello"] }] },
];

/** Courses that are announced but not written yet. */
export const soonCourses = [
  { id: "js", sym: "JS", nameKey: "course.js" },
  { id: "rust", sym: "Rs", nameKey: "course.rust" },
  { id: "node", sym: "N", nameKey: "course.node" },
];

export const courseById = (id: string | null | undefined) => courses.find((c) => c.id === id);
export const courseOfLesson = (key: string) => courses.find((c) => c.units.some((u) => u.lessons.includes(key)));
export const courseLessons = (c: Course) => c.units.flatMap((u) => u.lessons);
/** Every unit of every course. */
export const units: Unit[] = courses.flatMap((c) => c.units);

/** Horizontal wiggle of the lesson path, in px. */
export const pathOffsets = [0, 70, 110, 70, 0, -70, -110, -70];
