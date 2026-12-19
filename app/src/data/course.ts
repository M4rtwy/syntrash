export type Unit = {
  id: number;
  section: string;
  title: string;
  accent: "lime" | "blue" | "pink";
  lessons: string[];
};

export const units: Unit[] = [
  {
    id: 1,
    section: "SECTION 1, UNIT 1",
    title: "Meet HTML",
    accent: "lime",
    lessons: ["Your first tag", "Headings", "Paragraphs", "Lists", "Links", "Unit chest"],
  },
  {
    id: 2,
    section: "SECTION 1, UNIT 2",
    title: "Style it with CSS",
    accent: "blue",
    lessons: ["Selectors", "Colors", "Fonts", "The box model", "Spacing", "Unit chest"],
  },
  {
    id: 3,
    section: "SECTION 1, UNIT 3",
    title: "Meet PHP",
    accent: "pink",
    lessons: ["Hello, PHP", "Variables", "Conditions", "Loops", "Functions", "Unit chest"],
  },
];

/** Horizontal wiggle of the lesson path, in px. */
export const pathOffsets = [0, 70, 110, 70, 0, -70, -110, -70];
