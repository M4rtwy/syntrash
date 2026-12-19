import { icon } from "../assets";
import { useI18n } from "../i18n/i18n";
import type { Progress } from "../state/useProgress";

export function StatPills({ progress }: { progress: Progress }) {
  const { t } = useI18n();
  return (
    <div className="pills" aria-label={t("app.stats")}>
      <span className="pill pill--fire" title={t("stat.streak")}>
        <img src={icon("fire-burning")} alt="" width={34} height={34} />
        {progress.streak}
      </span>
      <span className="pill pill--gem" title={t("stat.gems")}>
        <img src={icon("gem")} alt="" width={34} height={34} />
        {progress.gems}
      </span>
      <span className="pill pill--heart" title={t("stat.hearts")}>
        <img src={icon("heart-full")} alt="" width={34} height={34} />
        {progress.hearts}
      </span>
    </div>
  );
}
