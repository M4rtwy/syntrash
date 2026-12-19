import { icon } from "../assets";
import type { Progress } from "../state/useProgress";

export function StatPills({ progress }: { progress: Progress }) {
  return (
    <div className="pills" aria-label="Your stats">
      <span className="pill pill--fire" title="Day streak">
        <img src={icon("fire-burning")} alt="" width={34} height={34} />
        {progress.streak}
      </span>
      <span className="pill pill--gem" title="Gems">
        <img src={icon("gem")} alt="" width={34} height={34} />
        {progress.gems}
      </span>
      <span className="pill pill--heart" title="Hearts">
        <img src={icon("heart-full")} alt="" width={34} height={34} />
        {progress.hearts}
      </span>
    </div>
  );
}
