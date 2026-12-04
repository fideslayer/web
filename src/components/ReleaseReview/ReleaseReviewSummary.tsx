import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { pluralKey } from "../../i18n/plurals";
import {
  artifactCount,
  type CoverageRow,
  reportStateKeys,
  type ReportState,
} from "./release-review-data";
import {
  artifactCountForms,
  blockingIssueForms,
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
          <HelpLabel help={t("ui.release.help.reportSummary")}>
            {t("ui.release.reportSummary")}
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
          help={t("ui.release.help.flowCoverage")}
          label={t("ui.release.flowCoverage")}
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
          help={t("ui.release.help.uncertainty")}
          label={t("ui.release.uncertainty")}
          value={t(pluralKey(locale, questions, questionCardForms), {
            count: String(questions),
          })}
        />
        <SummaryMetric
          help={t("ui.release.help.evidenceBundle")}
          label={t("ui.release.evidenceBundle")}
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
        <HelpLabel help={t("ui.release.help.evidenceBundleCard")}>
          {t("ui.release.evidenceBundle")}
        </HelpLabel>
      </h2>
      <ul>
        <li>{t("ui.report.reportAnswers")}</li>
        <li>{t("ui.release.evidenceTimelines")}</li>
        <li>{t("ui.release.evidenceTraces")}</li>
        <li>{t("ui.release.evidenceScreenshots")}</li>
      </ul>
      <p>
        <HelpLabel help={t("ui.release.help.devMode")}>
          {t("ui.release.devLogsHidden")}
        </HelpLabel>{" "}
        <span className="muted">{t("ui.release.enableDevMode")}</span>
      </p>
    </section>
  );
}
