import type { Evidence, Run } from "../../../api";
import { useTranslation } from "../../../i18n";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import {
  deriveReportAnswerEntries,
  deriveReportAnswerEntriesFromAnswers,
  deriveReportAnswerReviewSummary,
} from "../../ReportSurface/answers/reportAnswers";
import { ReportAnswers } from "../../ReportSurface/sections/ReportSections";
import { AgentReportReviewSummary } from "./AgentReportReviewSummary";
import "../../ReportSurface/report-result.css";

export function AgentVerdict({ run }: { run: Run }) {
  const { t } = useTranslation();
  if (typeof run.agent_result !== "number") return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.confidence")}>
          {t("wf.detail.agentReport")}
        </HelpLabel>
      </h2>
      <p>
        {t("ui.report.confidence")}{" "}
        <span className="decision agent-score">
          {run.agent_result.toFixed(2)}
        </span>
        {run.agent_summary && <> {run.agent_summary}</>}
      </p>
    </section>
  );
}

export function AgentReport({
  answers = null,
  evidence = null,
  report = null,
}: {
  answers?: Run["report_answers"] | null;
  evidence?: Evidence | null;
  report?: string | null;
}) {
  const { t } = useTranslation();
  const reportText = report ?? evidence?.run.report ?? null;
  const answerEntries = evidence
    ? deriveReportAnswerEntries(evidence)
    : deriveReportAnswerEntriesFromAnswers(answers);
  const hasStructuredAnswers = answerEntries.length > 0;
  if (!reportText && !hasStructuredAnswers) return null;
  const summary = deriveReportAnswerReviewSummary(answerEntries);

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("wf.detail.agentReport")}
        </HelpLabel>
      </h2>
      {hasStructuredAnswers ? (
        <AgentReportReviewSummary summary={summary} />
      ) : null}
      {hasStructuredAnswers ? (
        <ReportAnswers defaultOpen entries={answerEntries} />
      ) : null}
      {!hasStructuredAnswers && reportText ? (
        <p className="report">{reportText}</p>
      ) : null}
      {reportText && hasStructuredAnswers ? (
        <details className="report-disclosure">
          <summary>{t("ui.report.evidenceDetails")}</summary>
          <p className="report">{reportText}</p>
        </details>
      ) : null}
    </section>
  );
}
