import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LessonPath } from "../components/LessonPath";
import { SidePanel } from "../components/SidePanel";
import { Sidebar, TabBar, type NavKey } from "../components/Sidebar";
import { StatPills } from "../components/StatPills";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/useProgress";

export default function Home() {
  const { progress } = useProgress();
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onNavigate = (key: NavKey) => {
    if (key !== "learn") setToast("That page is not built yet. The raccoon is working on it.");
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
        </div>
        <LessonPath
          completed={progress.completed}
          onLesson={(title, state) =>
            setToast(
              state === "locked"
                ? "Finish the earlier lessons first."
                : state === "done"
                  ? `"${title}" is done. Replaying is coming soon.`
                  : `"${title}" starts here. Lessons are coming soon.`,
            )
          }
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
