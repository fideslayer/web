import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import type { ReleaseQuestion } from "./ReleaseReview";
import {
  artifactCount,
  reportReason,
  type CoverageRow,
} from "./releaseReviewModel";

export function ReleaseReviewDashboard({
  confidence,
  questions,
  reportState,
  rows,
}: {
  confidence: number;
  questions: ReleaseQuestion[];
  reportState: string;
  rows: CoverageRow[];
}) {
  const { t } = useTranslation();
  const passed = rows.filter((row) => row.outcome === "PASS").length;
  const blockers = rows.filter((row) => row.outcome === "BLOCKED").length;

  return (
    <div className="release-grid">
      <section className="decision-card">
        <p className="eyebrow">
          <HelpLabel help={t("ui.report.confidence")}>
            {t("wf.setup.summary")}
          </HelpLabel>
        </p>
        <h2>{reportState}</h2>
        <div
          aria-label={`Confidence ${confidence}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={confidence}
          className="confidence-bar"
          role="progressbar"
        >
          <span style={{ width: `${confidence}%` }} />
        </div>
        <p>
          {reportReason(
            reportState,
            passed,
            rows.length,
            blockers,
            questions.length,
          )}
        </p>
      </section>
      <section className="release-summary-card">
        <SummaryMetric
          help={t("ui.report.evidenceDetails")}
          label={t("wf.setup.flows")}
          value={`${passed}/${rows.length || 0} passed`}
        />
        <SummaryMetric
          help={t("ui.report.headlineBlocked")}
          label={t("wf.detail.reason")}
          value={`${blockers} blocking`}
        />
        <SummaryMetric
          help={t("ui.report.headlineIncomplete")}
          label={t("wf.setup.report")}
          value={`${questions.length} question cards`}
        />
        <SummaryMetric
          help={t("ui.report.requiredEvidence")}
          label={t("wf.detail.agentReport")}
          value={`${artifactCount(rows)} artifacts`}
        />
      </section>
    </div>
  );
}

function SummaryMetric({
  help,
  label,
  value,
}: {
  help: string;
  label: string;
  value: string;
}) {
  return (
    <div>
      <span>
        <HelpLabel help={help}>{label}</HelpLabel>
      </span>
      <strong>{value}</strong>
    </div>
  );
}
