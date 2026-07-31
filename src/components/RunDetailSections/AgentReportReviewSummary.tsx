import type { ReportAnswerReviewSummary } from "../DogfoodResultSurface/reportAnswers";

export function AgentReportReviewSummary({ summary }: { summary: ReportAnswerReviewSummary }) {
  const missing = summary.total - summary.answered;

  return (
    <div className="agent-report-review-summary" aria-label="Agent report review summary">
      <strong>Review-ready answers</strong>
      <span>{summary.answered}/{summary.total} answered</span>
      <span>{summary.evidenceBacked} evidence-backed</span>
      <span>{summary.withConfidence} with confidence</span>
      {missing > 0 ? <small>{missing} answer needs follow-up before a clean decision.</small> : null}
    </div>
  );
}
