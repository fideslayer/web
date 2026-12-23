import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { APP_PATHS } from "../../../app/paths";
import { HelpLabel, HelpTooltip } from "../../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../../i18n";
import type { CoverageRow, ReleaseQuestion } from "../release-review-data";
import { ReleaseEvidenceBundle } from "../summary/ReleaseReviewSummary";

type ReleaseCoverageListProperties = {
  questions: ReleaseQuestion[];
  rows: CoverageRow[];
};

export function ReleaseCoverageList({
  // screenshot-policy: nonvisual-query-rewire
  questions,
  rows,
}: ReleaseCoverageListProperties) {
  const { t } = useTranslation();
  return (
    <>
      <section className="flow-coverage-card">
        <div className="section-heading-row">
          <h2>
            <HelpLabel help={t("ui.report.evidenceDetails")}>
              {t("wf.setup.flows")}
            </HelpLabel>
          </h2>
          <span>{t("ui.report.runContext")}</span>
        </div>
        {rows.length === 0 ? (
          <p className="muted">{t("wf.detail.noChanges")}</p>
        ) : null}
        {rows.map((row) => (
          <Link
            className="coverage-row"
            href={APP_PATHS.run(row.runId)}
            key={row.runId}
          >
            <div>
              <strong>{row.flowName}</strong>
              <p>{row.instructions}</p>
            </div>
            <span className={`coverage-status ${row.outcome.toLowerCase()}`}>
              {row.outcome}
            </span>
            <span>{row.blocker}</span>
            <span>
              {row.artifacts} {t("ui.report.requiredEvidence")}
            </span>
            <span>{row.nextStep}</span>
          </Link>
        ))}
      </section>
      <aside className="release-side-rail">
        <section>
          <h2>
            <HelpLabel help={t("ui.report.why")}>
              {t("wf.setup.report")}
            </HelpLabel>
          </h2>
          {questions.length === 0 ? (
            <p className="muted">{t("ui.report.headlineIncomplete")}</p>
          ) : null}
          {questions.map((question) => (
            <article className="question-card" key={question.id}>
              <h3>{question.title}</h3>
              <p>{question.detail}</p>
              <button type="button">{question.action}</button>
              <HelpTooltip label={question.action}>
                {t("ui.report.why")}
              </HelpTooltip>
              <button className="secondary" type="button">
                {t("ui.review.note")}
              </button>
              <HelpTooltip label={t("ui.review.note")}>
                {t("ui.report.evidenceDetails")}
              </HelpTooltip>
            </article>
          ))}
        </section>
        <ReleaseEvidenceBundle />
      </aside>
    </>
  );
}
