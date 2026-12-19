import { brand, icon } from "../assets";

export type NavKey = "learn" | "practice" | "leagues" | "quests" | "profile" | "more";

const items: { key: NavKey; label: string; icon: string }[] = [
  { key: "learn", label: "Learn", icon: "home" },
  { key: "practice", label: "Practice", icon: "book" },
  { key: "leagues", label: "Leagues", icon: "league-shield" },
  { key: "quests", label: "Quests", icon: "chest-closed" },
  { key: "profile", label: "Profile", icon: "raccoon-face" },
  { key: "more", label: "More", icon: "gear" },
];

type Props = { active: NavKey; onNavigate: (key: NavKey) => void };
type SidebarProps = Props & { userName?: string; onLogOut?: () => void };

export function Sidebar({ active, onNavigate, userName, onLogOut }: SidebarProps) {
  return (
    <aside className="sidebar">
      <img className="sidebar__logo" src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
      <nav aria-label="Main">
        {items.map((item) => (
          <button
            key={item.key}
            className={`nav-item${item.key === active ? " nav-item--active" : ""}`}
            aria-current={item.key === active ? "page" : undefined}
            onClick={() => onNavigate(item.key)}
          >
            <img src={icon(item.icon)} alt="" width={36} height={36} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {userName && (
        <div className="sidebar__user">
          <span className="sidebar__name">{userName}</span>
          <button className="sidebar__logout" onClick={onLogOut}>
            Log out
          </button>
        </div>
      )}
    </aside>
  );
}

export function TabBar({ active, onNavigate }: Props) {
  const tabs = items.filter((i) => i.key !== "more");
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map((item) => (
        <button
          key={item.key}
          className={`tabbar__item${item.key === active ? " tabbar__item--active" : ""}`}
          aria-current={item.key === active ? "page" : undefined}
          onClick={() => onNavigate(item.key)}
        >
          <img src={icon(item.icon)} alt="" width={38} height={38} />
          <span>{item.key === "profile" ? "Me" : item.label}</span>
        </button>
      ))}
    </nav>
  );
}
