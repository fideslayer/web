import type { Flow, Run, Validation } from "../../api";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import { ReleaseSynthesisCard } from "./ReleaseSynthesisCard";
import { ReleaseReviewCoverage } from "./ReleaseReviewCoverage";
import { ReleaseReviewDashboard } from "./ReleaseReviewDashboard";
import { ReleaseReviewHero } from "./ReleaseReviewHero";
import { ReleaseReviewSidebar } from "./ReleaseReviewSidebar";
import {
  averageConfidence,
  questionCards,
  releaseReportState,
  toCoverageRow,
} from "./releaseReviewModel";
import "./release-review.css";

export interface ReleaseQuestion {
  id: string;
  title: string;
  detail: string;
  action: string;
}

export function ReleaseReview({
  flows,
  validations,
  runs,
}: {
  flows: Flow[];
  validations: Validation[];
  runs: Run[];
}) {
  const validation = validations[0] ?? null;
  const rows = runs
    .filter(
      (run) =>
        !run.archived_at &&
        (!validation || validation.run_ids.includes(run.id)),
    )
    .map((run) =>
      toCoverageRow(
        run,
        flows.find((flow) => flow.id === run.flow_id),
      ),
    );
  const questions = questionCards(rows);
  const reportState = releaseReportState(rows, questions);

  return (
    <section className="release-review">
      <ReleaseReviewHero reportState={reportState} validation={validation} />
      <ReleaseRunProgress
        validation={validation}
        rows={rows.map((row) => ({
          flowName: row.flowName,
          runId: row.runId,
          status: row.status,
        }))}
      />
      <ReleaseReviewDashboard
        confidence={averageConfidence(rows)}
        questions={questions}
        reportState={reportState}
        rows={rows}
      />
      <ReleaseSynthesisCard synthesis={validation?.synthesis ?? null} />
      <ReleaseReviewCoverage rows={rows} />
      <ReleaseReviewSidebar questions={questions} />
    </section>
  );
}
