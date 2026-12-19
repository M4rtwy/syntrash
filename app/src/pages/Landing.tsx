import { Link } from "react-router-dom";
import { brand, icon, pose } from "../assets";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";
import { useAuth } from "../state/auth";

const steps = [
  { icon: "book", key: "step.1" },
  { icon: "timer", key: "step.2" },
  { icon: "fire-burning", key: "step.3" },
];

const lessonTypes = [
  { icon: "quiz-bubble", key: "type.quiz" },
  { icon: "puzzle", key: "type.blocks" },
  { icon: "brackets", key: "type.gap" },
  { icon: "bug", key: "type.bug" },
  { icon: "terminal", key: "type.code" },
];

const courses = [
  { sym: "</>", name: "HTML", color: "var(--orange)", available: true },
  { sym: "{ }", name: "CSS", color: "var(--blue)", available: true },
  { sym: "php", name: "PHP", color: "var(--pink)", available: true },
  { sym: "JS", name: "JavaScript", color: "var(--yellow)", available: false },
  { sym: "Rs", name: "Rust", color: "var(--red)", available: false },
];

const perks = [
  { icon: "fire-frozen", key: "perk.freeze" },
  { icon: "medal-gold", key: "perk.leagues" },
  { icon: "heart-full", key: "perk.hearts" },
  { icon: "chest-closed", key: "perk.quests" },
];

export default function Landing() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <div className="landing">
      <header className="lnav">
        <Link to="/" className="lnav__logo" aria-label={t("auth.homeAria")}>
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>
        <nav className="lnav__links" aria-label="Sections">
          <a href="#how">{t("nav.how")}</a>
          <a href="#courses">{t("nav.courses")}</a>
          <a href="#rewards">{t("nav.rewards")}</a>
        </nav>
        <div className="lnav__cta">
          <LanguageSwitch />
          {user ? (
            <Link className="btn btn--small" to="/learn">
              {t("nav.continue")}
            </Link>
          ) : (
            <>
              <Link className="btn btn--small btn--ghost" to="/login">
                {t("nav.login")}
              </Link>
              <Link className="btn btn--small" to="/signup">
                {t("nav.getStarted")}
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__text">
            <h1>
              {t("hero.line1")}
              <br />
              <span className="lime">{t("hero.hl")}</span> {t("hero.line2")}
            </h1>
            <p className="hero__sub">{t("hero.sub")}</p>
            <div className="hero__buttons">
              {user ? (
                <Link className="btn btn--wide" to="/learn">
                  {t("nav.continue")}
                </Link>
              ) : (
                <>
                  <Link className="btn btn--wide" to="/signup">
                    {t("nav.getStarted")}
                  </Link>
                  <Link className="btn btn--wide btn--secondary" to="/login">
                    {t("hero.have")}
                  </Link>
                </>
              )}
            </div>
            <p className="hero__hint">{t("hero.hint")}</p>
            <ul className="chips" aria-label={t("nav.courses")}>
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
            <p className="bubble hero__bubble">{t("hero.bubble")}</p>
            <img className="float float--fire" src={icon("fire-burning")} alt="" />
            <img className="float float--gem" src={icon("gem")} alt="" />
            <img className="float float--heart" src={icon("heart-full")} alt="" />
            <img className="float float--bolt" src={icon("xp-bolt")} alt="" />
          </div>
        </section>

        <section className="section" id="how">
          <h2 className="section__title">{t("how.title")}</h2>
          <p className="section__sub">{t("how.sub")}</p>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.key} className="card step">
                <span className="step__num">{i + 1}</span>
                <img src={icon(s.icon)} alt="" width={72} height={72} />
                <h3>{t(`${s.key}.title`)}</h3>
                <p>{t(`${s.key}.text`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section">
          <h2 className="section__title">{t("types.title")}</h2>
          <p className="section__sub">{t("types.sub")}</p>
          <ul className="types">
            {lessonTypes.map((x) => (
              <li key={x.key} className="card type">
                <img src={icon(x.icon)} alt="" width={72} height={72} />
                <h3>{t(`${x.key}.title`)}</h3>
                <p>{t(`${x.key}.text`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" id="courses">
          <h2 className="section__title">{t("courses.title")}</h2>
          <p className="section__sub">{t("courses.sub")}</p>
          <ul className="courses">
            {courses.map((c) => (
              <li key={c.name} className={`card course${c.available ? "" : " course--soon"}`}>
                <span className="course__badge" style={{ background: c.available ? c.color : undefined }}>
                  {c.sym}
                </span>
                <h3>{c.name}</h3>
                <p>{t(c.available ? "status.available" : "status.soon")}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="section rewards" id="rewards">
          <div className="rewards__art" aria-hidden="true">
            <img src={pose("pose-17-winner")} alt="" />
          </div>
          <div className="rewards__text">
            <h2 className="section__title">{t("rewards.title")}</h2>
            <p className="section__sub">{t("rewards.sub")}</p>
            <ul className="perks">
              {perks.map((p) => (
                <li key={p.key}>
                  <img src={icon(p.icon)} alt="" width={64} height={64} />
                  <div>
                    <h3>{t(`${p.key}.title`)}</h3>
                    <p>{t(`${p.key}.text`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section free">
          <div className="free__box">
            <h2>{t("free.title")}</h2>
            <ul>
              <li>{t("free.1")}</li>
              <li>{t("free.2")}</li>
              <li>{t("free.3")}</li>
            </ul>
          </div>
        </section>

        <section className="final">
          <img src={pose("pose-03-celebrate")} alt="" />
          <h2>{t("final.title")}</h2>
          <Link className="btn btn--wide" to={user ? "/learn" : "/signup"}>
            {user ? t("nav.continue") : t("nav.getStarted")}
          </Link>
        </section>
      </main>

      <footer className="lfooter">
        <img src={brand("syntrash-mark")} alt="" width={40} height={40} />
        <p>
          <a href="https://github.com/M4rtwy/syntrash" target="_blank" rel="noopener noreferrer">
            {t("footer.github")}
          </a>
          {" · "}
          {t("footer.text")}
        </p>
      </footer>
    </div>
  );
}
