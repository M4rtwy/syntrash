import { icon } from "../assets";

const quests = [
  { icon: "xp-bolt", title: "Earn 30 XP", pct: 50 },
  { icon: "fire-burning", title: "Keep your streak", pct: 100 },
  { icon: "target", title: "3 perfect answers", pct: 33 },
];

export function SidePanel() {
  return (
    <div className="side">
      <section className="card">
        <h3 className="card__title">Daily quests</h3>
        <ul className="quests">
          {quests.map((q) => (
            <li key={q.title} className="quest">
              <img src={icon(q.icon)} alt="" width={44} height={44} />
              <div className="quest__body">
                <span>{q.title}</span>
                <div className="bar bar--small" role="progressbar" aria-valuenow={q.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="bar__fill" style={{ width: `${q.pct}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3 className="card__title">Leagues</h3>
        <div className="card__row">
          <img src={icon("league-shield")} alt="" width={56} height={56} />
          <p>Finish 2 more lessons to join a league.</p>
        </div>
      </section>

      <section className="card">
        <h3 className="card__title">Raccoon says</h3>
        <div className="card__row">
          <img src={icon("raccoon-face")} alt="" width={56} height={56} />
          <p>
            <code>&lt;h1&gt;</code> is for headings. Not for shouting.
          </p>
        </div>
      </section>
    </div>
  );
}
