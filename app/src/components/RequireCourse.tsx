import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { courseById } from "../data/course";
import { useProgress } from "../state/progress";

/** The path needs a course, and a level for it; until then the person picks them. */
export function RequireCourse({ children }: { children: ReactNode }) {
  const { progress } = useProgress();
  const course = courseById(progress.course);
  if (!course) return <Navigate to="/courses" replace />;
  if (!progress.levels[course.id]) return <Navigate to={`/level/${course.id}`} replace />;
  if (!progress.settings.goalSet) return <Navigate to="/goal" replace />;
  return children;
}
