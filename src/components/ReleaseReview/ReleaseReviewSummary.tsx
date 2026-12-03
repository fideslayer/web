import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import {
  artifactCount,
  type CoverageRow,
  reportStateKeys,
  type ReportState,
} from "./release-review-data";
import {
  artifactCountForms,
  blockingIssueForms,
  pluralKey,
  questionCardForms,
  summaryLineForms,
} from "./release-review-plurals";

type ReleaseReviewSummaryProperties = {
  blockers: number;
  confidence: number;
  passed: number;
  questions: number;
  reportState: ReportState;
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
  const { locale, t } = useTranslation();
  const total = rows.length;
  const reason =
    reportState === "REPORT READY"
      ? t("ui.release.evidenceReady")
      : reportState === "BLOCKERS FOUND"
        ? t(pluralKey(locale, blockers, blockingIssueForms), {
            count: String(blockers),
          })
        : t(pluralKey(locale, questions, summaryLineForms), {
            count: String(questions),
            passed: String(passed),
            total: String(total),
          });
  return (
    <div className="release-grid">
      <section className="decision-card">
        <p className="eyebrow">
          <HelpLabel help={t("ui.report.confidence")}>
            {t("wf.setup.summary")}
          </HelpLabel>
        </p>
        <h2>{t(reportStateKeys[reportState])}</h2>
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
        <p>{reason}</p>
      </section>
      <section className="release-summary-card">
        <SummaryMetric
          help={t("ui.report.evidenceDetails")}
          label={t("wf.setup.flows")}
          value={t("ui.release.passedRatio", {
            passed: String(passed),
            total: String(total),
          })}
        />
        <SummaryMetric
          help={t("ui.report.headlineBlocked")}
          label={t("wf.detail.reason")}
          value={t("ui.release.blockingCount", { count: String(blockers) })}
        />
        <SummaryMetric
          help={t("ui.report.headlineIncomplete")}
          label={t("wf.setup.report")}
          value={t(pluralKey(locale, questions, questionCardForms), {
            count: String(questions),
          })}
        />
        <SummaryMetric
          help={t("ui.report.requiredEvidence")}
          label={t("wf.detail.agentReport")}
          value={t(pluralKey(locale, artifactCount(rows), artifactCountForms), {
            count: String(artifactCount(rows)),
          })}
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
