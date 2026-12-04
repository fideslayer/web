import type { ReportAnswerReviewSummary } from "../ReportSurface/reportAnswers";
import { useTranslation } from "../../i18n";

export function AgentReportReviewSummary({
  summary,
}: {
  summary: ReportAnswerReviewSummary;
}) {
  const { t } = useTranslation();
  const missing = summary.total - summary.answered;

  return (
    <div
      className="agent-report-review-summary"
      aria-label={t("wf.setup.review")}
    >
      <strong>{t("wf.setup.ready")}</strong>
      <span>
        {summary.answered}/{summary.total} {t("ui.run.answered")}
      </span>
      <span>
        {summary.evidenceBacked} {t("ui.run.evidenceBacked")}
      </span>
      <span>
        {summary.withConfidence} {t("ui.run.withConfidence")}
      </span>
      {missing > 0 ? (
        <small>
          {missing} {t("wf.setup.changeContext")}
        </small>
      ) : null}
    </div>
  );
}
