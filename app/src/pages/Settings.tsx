import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";
import { GOALS } from "../state/game";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/progress";

export default function Settings() {
  const { t } = useI18n();
  const { logOut } = useAuth();
  const navigate = useNavigate();
  const { progress: p, commit } = useProgress();
  const set = (patch: Partial<typeof p.settings>) => commit({ ...p, settings: { ...p.settings, ...patch } });
  return (
    <AppShell active="more">
      <div className="page">
        <h1 className="page__title">{t("nav.more")}</h1>
        <p className="page__sub">{t("settings.sub")}</p>
        <ul className="setlist">
          <li className="set">
            <div><strong>{t("settings.goal")}</strong><span>{t("settings.goalText")}</span></div>
            <div className="seg" role="group" aria-label={t("settings.goal")}>
              {GOALS.map((g) => (
                <button key={g} className={`seg__btn${p.settings.goal === g ? " seg__btn--on" : ""}`} aria-pressed={p.settings.goal === g} onClick={() => set({ goal: g })}>
                  {g} min
                </button>
              ))}
            </div>
          </li>
          <li className="set">
            <div><strong>{t("settings.course")}</strong><span>{t("settings.courseText")}</span></div>
            <Link className="btn btn--secondary btn--small" to="/courses">{t("settings.courseBtn")}</Link>
          </li>
          <li className="set">
            <div><strong>{t("settings.lang")}</strong><span>{t("settings.langText")}</span></div>
            <LanguageSwitch />
          </li>
          <li className="set">
            <div><strong>{t("settings.sound")}</strong><span>{t("settings.soundText")}</span></div>
            <button className={`switch${p.settings.sound ? " switch--on" : ""}`} role="switch" aria-checked={p.settings.sound} onClick={() => set({ sound: !p.settings.sound })}>
              <span />
            </button>
          </li>
          <li className="set">
            <div><strong>{t("settings.lig")}</strong><span>{t("settings.ligText")}</span></div>
            <button className={`switch${p.settings.ligatures ? " switch--on" : ""}`} role="switch" aria-checked={p.settings.ligatures} onClick={() => set({ ligatures: !p.settings.ligatures })}>
              <span />
            </button>
          </li>
        </ul>
        <button
          className="btn btn--secondary btn--small"
          onClick={() => {
            logOut();
            navigate("/");
          }}
        >
          {t("app.logout")}
        </button>
      </div>
    </AppShell>
  );
}
