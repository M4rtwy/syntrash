import { brand, icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { LanguageSwitch } from "./LanguageSwitch";

export type NavKey = "learn" | "practice" | "leagues" | "quests" | "profile" | "more";

const items: { key: NavKey; icon: string }[] = [
  { key: "learn", icon: "home" },
  { key: "practice", icon: "book" },
  { key: "leagues", icon: "league-shield" },
  { key: "quests", icon: "chest-closed" },
  { key: "profile", icon: "raccoon-face" },
  { key: "more", icon: "gear" },
];

type Props = { active: NavKey; onNavigate: (key: NavKey) => void };
type SidebarProps = Props & { userName?: string; onLogOut?: () => void };

export function Sidebar({ active, onNavigate, userName, onLogOut }: SidebarProps) {
  const { t } = useI18n();
  return (
    <aside className="sidebar">
      <img className="sidebar__logo" src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
      <nav aria-label={t("app.mainNav")}>
        {items.map((item) => (
          <button
            key={item.key}
            className={`nav-item${item.key === active ? " nav-item--active" : ""}`}
            aria-current={item.key === active ? "page" : undefined}
            onClick={() => onNavigate(item.key)}
          >
            <img src={icon(item.icon)} alt="" width={36} height={36} />
            <span>{t(`nav.${item.key}`)}</span>
          </button>
        ))}
      </nav>
      {userName && (
        <div className="sidebar__user">
          <LanguageSwitch />
          <span className="sidebar__name">{userName}</span>
          <button className="sidebar__logout" onClick={onLogOut}>
            {t("app.logout")}
          </button>
        </div>
      )}
    </aside>
  );
}

export function TabBar({ active, onNavigate }: Props) {
  const { t } = useI18n();
  const tabs = items.filter((i) => i.key !== "more");
  return (
    <nav className="tabbar" aria-label={t("app.mainNav")}>
      {tabs.map((item) => (
        <button
          key={item.key}
          className={`tabbar__item${item.key === active ? " tabbar__item--active" : ""}`}
          aria-current={item.key === active ? "page" : undefined}
          onClick={() => onNavigate(item.key)}
        >
          <img src={icon(item.icon)} alt="" width={38} height={38} />
          <span>{item.key === "profile" ? t("nav.me") : t(`nav.${item.key}`)}</span>
        </button>
      ))}
    </nav>
  );
}
