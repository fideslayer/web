import type { Flow, Run, Validation } from "../../api";
import { useTranslation } from "../../i18n";
import { pluralKey } from "../../i18n/plurals";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { ReleaseCoverageList } from "./ReleaseCoverageList";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import { ReleaseSynthesisCard } from "./ReleaseSynthesisCard";
import {
  averageConfidence,
  type ReportState,
  questionCards,
  releaseReportState,
  reportStateKeys,
  toCoverageRow,
  validationTitle,
} from "./release-review-data";
import { flowCountForms, runCountForms } from "./release-review-plurals";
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

function ReleaseHero({ reportState }: { reportState: ReportState }) {
  const { t } = useTranslation();
  return (
    <header className="release-hero">
      <div>
        <p className="eyebrow">{t("ui.release.validationReview")}</p>
        <h1>
          <HelpLabel help={t("ui.release.help.validationReport")}>
            {t("ui.release.validationReport")}
          </HelpLabel>
        </h1>
        <p className="muted">{t("wf.setup.reviewDescription")}</p>
      </div>
      <span
        className={`release-verdict ${reportState.toLowerCase().replaceAll(" ", "-")}`}
      >
        {t(reportStateKeys[reportState])}
      </span>
    </header>
  );
}

function ReleaseCheckCard({ validation }: { validation: Validation | null }) {
  const { locale, t } = useTranslation();
  const flowCount = validation?.flow_ids.length ?? 0;
  const runCount = validation?.run_ids.length ?? 0;
  return (
    <section className="release-check-card">
      <p className="eyebrow">
        <HelpLabel help={t("ui.release.help.validation")}>
          {t("ui.release.validation")}
        </HelpLabel>
      </p>
      <strong>
        {validation
          ? validationTitle(validation)
          : t("ui.report.confidenceLoading")}
      </strong>
      <span>
        {validation
          ? `${validation.environment_key} · ${t(pluralKey(locale, flowCount, flowCountForms), { count: String(flowCount) })} · ${t(pluralKey(locale, runCount, runCountForms), { count: String(runCount) })}`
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
