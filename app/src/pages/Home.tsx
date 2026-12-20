import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";
import { LessonPath } from "../components/LessonPath";
import { SidePanel } from "../components/SidePanel";
import { Sidebar, TabBar, type NavKey } from "../components/Sidebar";
import { StatPills } from "../components/StatPills";
import { lessonQuestions } from "../data/lessons";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/useProgress";

export default function Home() {
  const { progress } = useProgress();
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onNavigate = (key: NavKey) => {
    if (key !== "learn") setToast(t("toast.notBuilt"));
  };

  return (
    <div className="shell">
      <Sidebar
        active="learn"
        onNavigate={onNavigate}
        userName={user?.name}
        onLogOut={() => {
          logOut();
          navigate("/");
        }}
      />

      <main className="main">
        <div className="main__stats">
          <StatPills progress={progress} />
          <LanguageSwitch className="lang--main" />
        </div>
        <LessonPath
          completed={progress.completed}
          onLesson={(_title, state, n, key) => {
            if (state === "locked") return setToast(t("toast.locked"));
            if (!lessonQuestions[key]) return setToast(t("toast.soon"));
            navigate(`/lesson/${n}`);
          }}
        />
      </main>

      <div className="rail">
        <StatPills progress={progress} />
        <SidePanel />
      </div>

      <TabBar active="learn" onNavigate={onNavigate} />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
