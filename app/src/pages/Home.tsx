import { useNavigate } from "react-router-dom";
import { AppShell, useToast } from "../components/AppShell";
import { LessonPath } from "../components/LessonPath";
import { lessonQuestions } from "../data/lessons";
import { useI18n } from "../i18n/i18n";
import { useProgress } from "../state/progress";

function Path() {
  const { progress } = useProgress();
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useI18n();
  return (
    <LessonPath
      completed={progress.completed}
      onLesson={(_title, state, n, key) => {
        if (state === "locked") return toast(t("toast.locked"));
        if (!lessonQuestions[key]) return toast(t("toast.soon"));
        navigate(`/lesson/${n}`);
      }}
    />
  );
}

export default function Home() {
  return (
    <AppShell active="learn">
      <Path />
    </AppShell>
  );
}
