import { useNavigate } from "react-router-dom";
import { AppShell, useToast } from "../components/AppShell";
import { CourseSwitcher } from "../components/CourseSwitcher";
import { LessonPath } from "../components/LessonPath";
import { StreakOverlays } from "../components/rewards";
import { courseById, courses } from "../data/course";
import { lessonQuestions } from "../data/lessons";
import { useI18n } from "../i18n/i18n";
import { completedIn } from "../state/game";
import { useProgress } from "../state/progress";

function Path() {
  const { progress } = useProgress();
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useI18n();
  const course = courseById(progress.course) ?? courses[0];
  return (
    <>
      <StreakOverlays />
      <CourseSwitcher current={course} />
      <LessonPath
        course={course}
        completed={completedIn(progress, course.id)}
        onLesson={(_title, state, _n, key) => {
          if (state === "locked") return toast(t("toast.locked"));
          if (!lessonQuestions[key]) return toast(t("toast.soon"));
          navigate(`/lesson/${key}`);
        }}
      />
    </>
  );
}

export default function Home() {
  return (
    <AppShell active="learn">
      <Path />
    </AppShell>
  );
}
