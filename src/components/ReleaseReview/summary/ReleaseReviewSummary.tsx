import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../../i18n";
import {
  artifactCount,
  type CoverageRow,
  reportReason,
} from "../release-review-data";

type ReleaseReviewSummaryProperties = {
  blockers: number;
  confidence: number;
  passed: number;
  questions: number;
  reportState: string;
  rows: CoverageRow[];
};

export function ReleaseReviewSummary({
  blockers,
  confidence,
  passed,
  questions,
  reportState,
  rows,
}: ReleaseReviewSummaryProperties) {
  const { t } = useTranslation();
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
          aria-label={`${t("ui.report.confidence")} ${confidence}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={confidence}
          className="confidence-bar"
          role="progressbar"
        >
          <span style={{ width: `${confidence}%` }} />
        </div>
        <p>
          {reportReason(reportState, passed, rows.length, blockers, questions)}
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
          value={`${questions} question cards`}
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

export function ReleaseEvidenceBundle() {
  const { t } = useTranslation();
  return (
    <section className="evidence-bundle-card">
      <h2>
        <HelpLabel help={t("ui.report.requiredEvidence")}>
          {t("wf.detail.agentReport")}
        </HelpLabel>
      </h2>
      <ul>
        <li>{t("wf.detail.agentReport")}</li>
        <li>{t("ui.report.runContext")}</li>
        <li>{t("ui.report.evidenceDetails")}</li>
        <li>{t("ui.report.requiredEvidence")}</li>
      </ul>
      <p>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>{" "}
        <span className="muted">{t("ui.report.manualActions")}</span>
      </p>
    </section>
  );
}
