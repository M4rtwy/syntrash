import { Link } from "react-router-dom";
import { brand, icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { LanguageSwitch } from "./LanguageSwitch";

export type NavKey = "learn" | "practice" | "leagues" | "quests" | "profile" | "more";

const items: { key: NavKey; icon: string; to: string }[] = [
  { key: "learn", icon: "home", to: "/learn" },
  { key: "practice", icon: "book", to: "/practice" },
  { key: "leagues", icon: "league-shield", to: "/leagues" },
  { key: "quests", icon: "chest-closed", to: "/quests" },
  { key: "profile", icon: "raccoon-face", to: "/profile" },
  { key: "more", icon: "gear", to: "/settings" },
];

type Props = { active: NavKey };
type SidebarProps = Props & { userName?: string; onLogOut?: () => void };

export function Sidebar({ active, userName, onLogOut }: SidebarProps) {
  const { t } = useI18n();
  return (
    <aside className="sidebar">
      <Link to="/learn" aria-label="Syntrash">
        <img className="sidebar__logo" src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
      </Link>
      <nav aria-label={t("app.mainNav")}>
        {items.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`nav-item${item.key === active ? " nav-item--active" : ""}`}
            aria-current={item.key === active ? "page" : undefined}
          >
            <img src={icon(item.icon)} alt="" width={36} height={36} />
            <span>{t(`nav.${item.key}`)}</span>
          </Link>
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

export function TabBar({ active }: Props) {
  const { t } = useI18n();
  const tabs = items.filter((i) => i.key !== "more");
  return (
    <nav className="tabbar" aria-label={t("app.mainNav")}>
      {tabs.map((item) => (
        <Link
          key={item.key}
          to={item.to}
          className={`tabbar__item${item.key === active ? " tabbar__item--active" : ""}`}
          aria-current={item.key === active ? "page" : undefined}
        >
          <img src={icon(item.icon)} alt="" width={38} height={38} />
          <span>{item.key === "profile" ? t("nav.me") : t(`nav.${item.key}`)}</span>
        </Link>
      ))}
    </nav>
  );
}
