import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../state/auth";
import { LanguageSwitch } from "./LanguageSwitch";
import { SidePanel } from "./SidePanel";
import { Sidebar, TabBar, type NavKey } from "./Sidebar";
import { StatPills } from "./StatPills";

const ToastContext = createContext<(message: string) => void>(() => {});
/** Shows a short message at the bottom of the screen. */
export const useToast = () => useContext(ToastContext);

type Props = { active: NavKey; rail?: ReactNode; children: ReactNode };

/** The frame of every page after login: sidebar, content, right rail, tab bar on a phone. */
export function AppShell({ active, rail, children }: Props) {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);
  const show = useCallback((m: string) => setToast(m), []);

  return (
    <ToastContext.Provider value={show}>
      <div className="shell">
        <Sidebar
          active={active}
          userName={user?.name}
          onLogOut={() => {
            logOut();
            navigate("/");
          }}
        />
        <main className="main">
          <div className="main__stats">
            <StatPills />
            <LanguageSwitch className="lang--main" />
          </div>
          {children}
        </main>
        <div className="rail">
          <StatPills />
          {rail ?? <SidePanel />}
        </div>
        <TabBar active={active} />
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
