import { AppShell, useToast } from "../components/AppShell";
import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import { buy, doubleActive, MAX_FREEZES, SHOP, type ShopItem } from "../state/game";
import { clock, useClock, useProgress } from "../state/progress";

const ITEMS: { id: ShopItem; icon: string }[] = [
  { id: "freeze", icon: "streak-freeze" },
  { id: "hearts", icon: "potion-heart" },
  { id: "double", icon: "potion-xp" },
];

function Inventory() {
  const { t } = useI18n();
  const { progress: p } = useProgress();
  const tick = useClock();
  return (
    <section className="card">
      <h3 className="card__title">{t("shop.inventory")}</h3>
      <ul className="inv">
        <li><img src={icon("streak-freeze")} alt="" width={36} height={36} />{t("shop.freezes", { n: p.freezes, max: MAX_FREEZES })}</li>
        <li>
          <img src={icon("potion-xp")} alt="" width={36} height={36} />
          {doubleActive(p, tick) ? t("shop.doubleOn", { time: clock(p.doubleUntil - tick) }) : t("shop.doubleOff")}
        </li>
      </ul>
    </section>
  );
}

function ShopBody() {
  const { t } = useI18n();
  const { progress: p, commit } = useProgress();
  const toast = useToast();
  return (
    <div className="page">
      <h1 className="page__title">{t("shop.title")}</h1>
      <p className="page__sub">{t("shop.sub")}</p>
      <ul className="shop">
        {ITEMS.map((it) => {
          const price = SHOP[it.id].price;
          const r = buy(p, it.id, Date.now());
          return (
            <li key={it.id} className="shop__item">
              <img src={icon(it.icon)} alt="" width={72} height={72} />
              <strong>{t(`shop.${it.id}`)}</strong>
              <span className="shop__desc">{t(`shop.${it.id}.text`)}</span>
              <button
                className="btn btn--small btn--gem"
                disabled={!r.ok}
                onClick={() => {
                  const res = buy(p, it.id, Date.now());
                  if (res.ok) {
                    commit(res.p);
                    toast(t("shop.bought"));
                  }
                }}
              >
                <img src={icon("gem")} alt="" width={26} height={26} /> {price}
              </button>
              {!r.ok && <span className="shop__why">{t(`shop.no.${r.reason}`)}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Shop() {
  return (
    <AppShell active="more" rail={<Inventory />}>
      <ShopBody />
    </AppShell>
  );
}
