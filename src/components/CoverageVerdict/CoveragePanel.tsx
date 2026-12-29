import type {
  CoverageItem,
  EvidenceStrength,
  Reviewer,
} from "../../coverage/coverage-types";
import "./coverage-panel.css";
import { useCoverageText, type CoverageTextKey } from "./coverage.translation";

const STRENGTH_KEY: Record<EvidenceStrength, CoverageTextKey> = {
  strong: "ui.coverage.strengthStrong",
  standard: "ui.coverage.strengthStandard",
  weaker: "ui.coverage.strengthWeaker",
};

export type CoveragePanelProps = {
  open: CoverageItem[];
  /** Null when nobody reviewed the run. */
  reviewer: Reviewer | null;
  evidence: { files: number; notes: number; strength: EvidenceStrength | null };
  /** Starts the runs that are missing; absent when the viewer cannot start runs. */
  onStartMissing?: () => void;
};

/** Side panel: who said pass, how much evidence there is, and what a Go still needs. */
export function CoveragePanel({
  open,
  reviewer,
  evidence,
  onStartMissing,
}: CoveragePanelProps) {
  const t = useCoverageText();
  const startable = open.filter((item) => item.flow_id !== null).length;
  const reviewerLine = !reviewer
    ? t("ui.coverage.reviewerNone")
    : reviewer.reviewer_kind === "human"
      ? t("ui.coverage.reviewerHuman", {
          name: reviewer.reviewed_display_name ?? "",
        })
      : reviewer.on_behalf_of_name
        ? t("ui.coverage.reviewerAgent", { owner: reviewer.on_behalf_of_name })
        : reviewer.owner_is_viewer
          ? t("ui.coverage.reviewerAgentYou")
          : reviewer.owner_known
            ? t("ui.coverage.reviewerAgentOtherMember")
            : t("ui.coverage.reviewerAgentUnknownOwner");
  return (
    // A div, not <aside>: the app shell styles every aside as a grid area.
    <div
      aria-label={t("ui.coverage.toReachGo")}
      className="vcov-panel"
      role="complementary"
    >
      <section className="vcov-box">
        <h2 className="vcov-kicker">{t("ui.coverage.whoSaidPass")}</h2>
        <p>
          <b>{reviewerLine}</b>
        </p>
        {reviewer?.self_approved ? (
          <p>
            {reviewer.on_behalf_of_name
              ? t("ui.coverage.selfApprovedBy", {
                  owner: reviewer.on_behalf_of_name,
                })
              : reviewer.owner_is_viewer
                ? t("ui.coverage.selfApprovedYou")
                : reviewer.owner_known
                  ? t("ui.coverage.selfApprovedMember")
                  : t("ui.coverage.selfApproved")}
          </p>
        ) : null}
      </section>
      <section className="vcov-box">
        <h2 className="vcov-kicker">{t("ui.coverage.evidence")}</h2>
        <p>
          {t("ui.coverage.evidenceCount", {
            files: evidence.files,
            notes: evidence.notes,
          })}
          {evidence.strength ? (
            <>
              <br />
              {t("ui.coverage.strength", {
                strength: t(STRENGTH_KEY[evidence.strength]),
              })}
            </>
          ) : null}
        </p>
      </section>
      <section className="vcov-box">
        <h2 className="vcov-kicker">{t("ui.coverage.toReachGo")}</h2>
        {open.length === 0 ? (
          <p>{t("ui.coverage.nothingLeft")}</p>
        ) : (
          <ol className="vcov-todo">
            {open.map((item) => (
              <li key={item.area_id}>
                {item.checker
                  ? t("ui.coverage.runFlow", { flow: item.checker })
                  : t("ui.coverage.addFlow", { area: item.title })}
              </li>
            ))}
          </ol>
        )}
        {onStartMissing && startable > 0 ? (
          <button
            className="vcov-button"
            onClick={onStartMissing}
            type="button"
          >
            {startable === 1
              ? t("ui.coverage.startOne")
              : t("ui.coverage.startMany", { count: startable })}
          </button>
        ) : null}
      </section>
    </div>
  );
}
