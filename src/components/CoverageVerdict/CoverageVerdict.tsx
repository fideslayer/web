import {
  summarizeCoverage,
  type CoverageItem,
  type CoverageStatus,
} from "../../coverage/coverage-types";
import { CoveragePanel, type CoveragePanelProps } from "./CoveragePanel";
import { useCoverageText, type CoverageTextKey } from "./coverage.translation";
import "./coverage-verdict.css";
import "./word-state/coverage-verdict-word.css";

const STATUS_KEY: Record<CoverageStatus, CoverageTextKey> = {
  checked: "ui.coverage.statusChecked",
  not_checked: "ui.coverage.statusNotChecked",
  failed: "ui.coverage.statusFailed",
  not_applicable: "ui.coverage.statusNotApplicable",
};

export type CoverageVerdictProps = Omit<CoveragePanelProps, "open"> & {
  items: CoverageItem[];
  /** "owner/repo · PR #263 · head 995876f" */
  subtitle: string;
  /** Set while the gate is pending; it replaces GO and NO-GO. */
  unfinished?: "running" | "pending";
};

/** The verdict opens on this table: every changed area, what checked it, and its status. */
export function CoverageVerdict({
  items,
  subtitle,
  unfinished,
  ...panel
}: CoverageVerdictProps) {
  const t = useCoverageText();
  const summary = summarizeCoverage(items);
  const reason =
    items.length === 0
      ? t("ui.coverage.reasonNoPlan")
      : summary.notChecked > 0
        ? t(
            unfinished
              ? "ui.coverage.reasonNotCheckedYet"
              : "ui.coverage.reasonNotChecked",
            {
              count: summary.notChecked,
              total: summary.total,
            },
          )
        : summary.failed > 0
          ? t("ui.coverage.reasonFailed", {
              count: summary.failed,
              total: summary.total,
            })
          : t("ui.coverage.reasonGo", { total: summary.total });
  return (
    <section className="vcov-verdict" aria-labelledby="vcov-word">
      <div className="vcov-main">
        <p className="vcov-kicker">{subtitle}</p>
        <h1
          className={`vcov-word vcov-word-${unfinished ?? summary.state}`}
          id="vcov-word"
        >
          {unfinished
            ? t(
                unfinished === "running"
                  ? "ui.coverage.wordRunning"
                  : "ui.coverage.wordPending",
              )
            : summary.state === "go"
              ? "GO"
              : "NO-GO"}
        </h1>
        <p className="vcov-reason">{reason}</p>
        <table className="vcov-table" aria-label={t("ui.coverage.tableLabel")}>
          <thead>
            <tr>
              <th scope="col">{t("ui.coverage.changes")}</th>
              <th scope="col">{t("ui.coverage.checkedBy")}</th>
              <th scope="col">{t("ui.coverage.status")}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={item.area_id}
                className={item.status === "checked" ? undefined : "vcov-gap"}
              >
                <td>
                  {item.title}
                  <small>{item.files.join(", ")}</small>
                </td>
                <td>
                  {item.status !== "not_checked" && item.checker ? (
                    item.checker
                  ) : (
                    <b>{t("ui.coverage.nothing")}</b>
                  )}
                </td>
                <td>
                  <span className={`vcov-status vcov-status-${item.status}`}>
                    {t(STATUS_KEY[item.status])}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="vcov-rule">{t("ui.coverage.rule")}</p>
      </div>
      <CoveragePanel {...panel} open={summary.open} />
    </section>
  );
}
