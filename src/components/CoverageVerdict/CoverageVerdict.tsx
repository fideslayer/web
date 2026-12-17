import {
  summarizeCoverage,
  type CoverageItem,
  type CoverageStatus,
} from "../../coverage/coverage-types";
import { useCoverageText, type CoverageTextKey } from "./coverage.translation";
import "./coverage-verdict.css";

const STATUS_KEY: Record<CoverageStatus, CoverageTextKey> = {
  checked: "ui.coverage.statusChecked",
  not_checked: "ui.coverage.statusNotChecked",
  failed: "ui.coverage.statusFailed",
  not_applicable: "ui.coverage.statusNotApplicable",
};

export type CoverageVerdictProps = {
  items: CoverageItem[];
  /** "owner/repo · PR #263 · head 995876f" */
  subtitle: string;
};

/** The verdict opens on this table: every changed area, what checked it, and its status. */
export function CoverageVerdict({ items, subtitle }: CoverageVerdictProps) {
  const t = useCoverageText();
  const summary = summarizeCoverage(items);
  const reason =
    items.length === 0
      ? t("ui.coverage.reasonNoPlan")
      : summary.notChecked > 0
        ? t("ui.coverage.reasonNotChecked", {
            count: summary.notChecked,
            total: summary.total,
          })
        : summary.failed > 0
          ? t("ui.coverage.reasonFailed", {
              count: summary.failed,
              total: summary.total,
            })
          : t("ui.coverage.reasonGo", { total: summary.total });
  return (
    <section className="coverage-verdict" aria-labelledby="coverage-word">
      <div className="coverage-main">
        <p className="coverage-kicker">{subtitle}</p>
        <h1
          className={`coverage-word coverage-word-${summary.state}`}
          id="coverage-word"
        >
          {summary.state === "go" ? "GO" : "NO-GO"}
        </h1>
        <p className="coverage-reason">{reason}</p>
        <table
          className="coverage-table"
          aria-label={t("ui.coverage.tableLabel")}
        >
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
                className={
                  item.status === "checked" ? undefined : "coverage-gap"
                }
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
                  <span
                    className={`coverage-status coverage-status-${item.status}`}
                  >
                    {t(STATUS_KEY[item.status])}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="coverage-rule">{t("ui.coverage.rule")}</p>
      </div>
    </section>
  );
}
