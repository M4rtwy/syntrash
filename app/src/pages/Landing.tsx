import { Link } from "react-router-dom";
import { brand, icon, pose } from "../assets";
import { useAuth } from "../state/auth";

const steps = [
  { icon: "book", title: "Pick a course and a level", text: "Start from zero or take a quick placement quiz. Nobody begins at the wrong spot." },
  { icon: "timer", title: "Learn in five minutes", text: "Short lessons with quizzes, code blocks and real code. One small win at a time." },
  { icon: "fire-burning", title: "Keep the streak alive", text: "Come back every day, earn XP and gems, and climb the weekly leagues." },
];

const lessonTypes = [
  { icon: "quiz-bubble", title: "Quizzes", text: "Pick the right answer. Quick and friendly." },
  { icon: "puzzle", title: "Code blocks", text: "Snap pieces of code into the right order." },
  { icon: "brackets", title: "Fill the gap", text: "A word is missing. Guess it, then see it work." },
  { icon: "bug", title: "Find the bug", text: "Spot the broken line before the raccoon does." },
  { icon: "terminal", title: "Real code", text: "Write HTML, CSS and PHP, checked by tests." },
];

const courses = [
  { sym: "</>", name: "HTML", color: "var(--orange)", status: "Available" },
  { sym: "{ }", name: "CSS", color: "var(--blue)", status: "Available" },
  { sym: "php", name: "PHP", color: "var(--pink)", status: "Available" },
  { sym: "JS", name: "JavaScript", color: "var(--yellow)", status: "Coming soon" },
  { sym: "Rs", name: "Rust", color: "var(--red)", status: "Coming soon" },
];

const perks = [
  { icon: "fire-frozen", title: "Streaks and freezes", text: "Miss a day? A streak freeze keeps your fire alive." },
  { icon: "medal-gold", title: "Weekly leagues", text: "Climb from Bronze to Diamond against other learners." },
  { icon: "heart-full", title: "Hearts, not stress", text: "Mistakes cost a heart. Practice earns them back." },
  { icon: "chest-closed", title: "Quests and rewards", text: "Daily and monthly quests pay out gems and XP." },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing">
      <header className="lnav">
        <Link to="/" className="lnav__logo" aria-label="Syntrash home">
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>
        <nav className="lnav__links" aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#courses">Courses</a>
          <a href="#rewards">Rewards</a>
        </nav>
        <div className="lnav__cta">
          {user ? (
            <Link className="btn btn--small" to="/learn">
              Continue learning
            </Link>
          ) : (
            <>
              <Link className="btn btn--small btn--ghost" to="/login">
                Log in
              </Link>
              <Link className="btn btn--small" to="/signup">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__text">
            <h1>
              Learn to code.
              <br />
              <span className="lime">Trash</span> the boredom.
            </h1>
            <p className="hero__sub">
              Short, free lessons in HTML, CSS, PHP and more. With a raccoon who has opinions.
            </p>
            <div className="hero__buttons">
              {user ? (
                <Link className="btn btn--wide" to="/learn">
                  Continue learning
                </Link>
              ) : (
                <>
                  <Link className="btn btn--wide" to="/signup">
                    Get started
                  </Link>
                  <Link className="btn btn--wide btn--secondary" to="/login">
                    I already have an account
                  </Link>
                </>
              )}
            </div>
            <p className="hero__hint">Free forever. You need an account to start a lesson, so your streak is safe.</p>
            <ul className="chips" aria-label="Courses">
              {courses.map((c) => (
                <li key={c.name} style={{ color: c.color }}>
                  {c.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero__art" aria-hidden="true">
            <div className="hero__glow" />
            <img className="hero__raccoon" src={pose("pose-01-idle")} alt="" />
            <p className="bubble hero__bubble">Oh. Another human. Fine, come in.</p>
            <img className="float float--fire" src={icon("fire-burning")} alt="" />
            <img className="float float--gem" src={icon("gem")} alt="" />
            <img className="float float--heart" src={icon("heart-full")} alt="" />
            <img className="float float--bolt" src={icon("xp-bolt")} alt="" />
          </div>
        </section>

        <section className="section" id="how">
          <h2 className="section__title">How it works</h2>
          <p className="section__sub">Five minutes a day beats five hours once a month.</p>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title} className="card step">
                <span className="step__num">{i + 1}</span>
                <img src={icon(s.icon)} alt="" width={72} height={72} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section">
          <h2 className="section__title">Five ways to practice</h2>
          <p className="section__sub">Every lesson mixes them, so it never gets dull.</p>
          <ul className="types">
            {lessonTypes.map((t) => (
              <li key={t.title} className="card type">
                <img src={icon(t.icon)} alt="" width={72} height={72} />
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" id="courses">
          <h2 className="section__title">Courses</h2>
          <p className="section__sub">Start with the web. More languages are on the way.</p>
          <ul className="courses">
            {courses.map((c) => (
              <li key={c.name} className={`card course${c.status !== "Available" ? " course--soon" : ""}`}>
                <span className="course__badge" style={{ background: c.status === "Available" ? c.color : undefined }}>
                  {c.sym}
                </span>
                <h3>{c.name}</h3>
                <p>{c.status}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="section rewards" id="rewards">
          <div className="rewards__art" aria-hidden="true">
            <img src={pose("pose-17-winner")} alt="" />
          </div>
          <div className="rewards__text">
            <h2 className="section__title">Learning that sticks</h2>
            <p className="section__sub">Little rewards that make you come back tomorrow.</p>
            <ul className="perks">
              {perks.map((p) => (
                <li key={p.title}>
                  <img src={icon(p.icon)} alt="" width={64} height={64} />
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section free">
          <div className="free__box">
            <h2>Free. For real.</h2>
            <ul>
              <li>No ads between you and a lesson</li>
              <li>No paywall in front of a course</li>
              <li>No credit card, ever</li>
            </ul>
          </div>
        </section>

        <section className="final">
          <img src={pose("pose-03-celebrate")} alt="" />
          <h2>Ready to trash some boredom?</h2>
          <Link className="btn btn--wide" to={user ? "/learn" : "/signup"}>
            {user ? "Continue learning" : "Get started"}
          </Link>
        </section>
      </main>

      <footer className="lfooter">
        <img src={brand("syntrash-mark")} alt="" width={40} height={40} />
        <p>Syntrash. Made with the help of AI (Claude Code). Fonts: Fredoka, Nunito and JetBrains Mono (OFL).</p>
      </footer>
    </div>
  );
}
