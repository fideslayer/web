import type { Flow, Run, Validation } from "../../api";
import { environmentLabel } from "../../environmentRef";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { ReleaseCoverageList } from "./ReleaseCoverageList";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import { ReleaseSynthesisCard } from "./ReleaseSynthesisCard";
import {
  averageConfidence,
  questionCards,
  releaseReportState,
  toCoverageRow,
  validationTitle,
} from "./release-review-data";
import { ReleaseReviewSummary } from "./ReleaseReviewSummary";
import "./release-review.css";

type ReleaseReviewProperties = {
  flows: Flow[];
  runs: Run[];
  validations: Validation[];
};

export function ReleaseReview({
  flows,
  runs,
  validations,
}: ReleaseReviewProperties) {
  const { t } = useTranslation();
  const validation = validations[0] ?? null;
  const rows = activeRuns(runs, validation).map((run) =>
    toCoverageRow(
      run,
      flows.find((flow) => flow.id === run.flow_id),
    ),
  );
  const questions = questionCards(rows);
  const reportState = releaseReportState(rows, questions);
  const passed = rows.filter((row) => row.outcome === "PASS").length;
  const blockers = rows.filter((row) => row.outcome === "BLOCKED").length;

  return (
    <section className="release-review">
      <ReleaseHero reportState={reportState} />
      <ReleaseCheckCard validation={validation} />
      <ReleaseRunProgress
        rows={rows.map(({ flowName, runId, status }) => ({
          flowName,
          runId,
          status,
        }))}
        validation={validation}
      />
      <ReleaseReviewSummary
        blockers={blockers}
        confidence={averageConfidence(rows)}
        passed={passed}
        questions={questions.length}
        reportState={reportState}
        rows={rows}
      />
      <ReleaseSynthesisCard synthesis={validation?.synthesis ?? null} />
      <ReleaseCoverageList questions={questions} rows={rows} />
    </section>
  );
}

function ReleaseHero({ reportState }: { reportState: string }) {
  const { t } = useTranslation();
  return (
    <header className="release-hero">
      <div>
        <p className="eyebrow">{t("wf.setup.review")}</p>
        <h1>
          <HelpLabel help={t("ui.report.evidenceDetails")}>
            {t("wf.setup.report")}
          </HelpLabel>
        </h1>
        <p className="muted">{t("wf.setup.reviewDescription")}</p>
      </div>
      <span
        className={`release-verdict ${reportState.toLowerCase().replaceAll(" ", "-")}`}
      >
        {reportState}
      </span>
    </header>
  );
}

function ReleaseCheckCard({ validation }: { validation: Validation | null }) {
  const { t } = useTranslation();
  return (
    <section className="release-check-card">
      <p className="eyebrow">
        <HelpLabel help={t("ui.report.runContext")}>
          {t("wf.setup.review")}
        </HelpLabel>
      </p>
      <strong>
        {validation
          ? validationTitle(validation)
          : t("ui.report.confidenceLoading")}
      </strong>
      <span>
        {validation
          ? `${environmentLabel(validation.environment)} · ${validation.flow_ids.length} ${t("wf.setup.flows")} · ${validation.run_ids.length} ${t("ui.runs.title")}`
          : t("wf.setup.reviewDescription")}
      </span>
    </section>
  );
}

function activeRuns(runs: Run[], validation: Validation | null) {
  return runs.filter(
    (run) =>
      !run.archived_at && (!validation || validation.run_ids.includes(run.id)),
  );
}
