import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { APP_PATHS } from "../../app/paths";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { pluralKey } from "../../i18n/plurals";
import { artifactCountForms } from "./release-review-plurals";
import {
  type CoverageRow,
  outcomeKeys,
  type ReleaseQuestion,
} from "./release-review-data";
import { ReleaseEvidenceBundle } from "./ReleaseReviewSummary";

type ReleaseCoverageListProperties = {
  questions: ReleaseQuestion[];
  rows: CoverageRow[];
};

export function ReleaseCoverageList({
  // screenshot-policy: nonvisual-query-rewire
  questions,
  rows,
}: ReleaseCoverageListProperties) {
  const { locale, t } = useTranslation();
  return (
    <>
      <section className="flow-coverage-card">
        <div className="section-heading-row">
          <h2>
            <HelpLabel help={t("ui.release.help.flowCoverageList")}>
              {t("wf.setup.flows")}
            </HelpLabel>
          </h2>
          <span>{t("ui.release.runSetProjection")}</span>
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
              <p>{row.instructions ?? t("ui.release.defaultInstructions")}</p>
            </div>
            <span className={`coverage-status ${row.outcome.toLowerCase()}`}>
              {t(outcomeKeys[row.outcome])}
            </span>
            <span>
              {row.blocker ??
                t(
                  row.outcome === "BLOCKED"
                    ? "ui.release.needsOwner"
                    : "ui.release.noBlockers",
                )}
            </span>
            <span>
              {t(pluralKey(locale, row.artifacts, artifactCountForms), {
                count: String(row.artifacts),
              })}
            </span>
            <span>{t(row.nextStep)}</span>
          </Link>
        ))}
      </section>
      <aside className="release-side-rail">
        <section>
          <h2>
            <HelpLabel help={t("ui.release.help.openQuestions")}>
              {t("wf.setup.report")}
            </HelpLabel>
          </h2>
          {questions.length === 0 ? (
            <p className="muted">{t("ui.release.noQuestions")}</p>
          ) : null}
          {questions.map((question) => (
            <article className="question-card" key={question.id}>
              <h3>
                {t("ui.release.questionTitle", { flow: question.flowName })}
              </h3>
              <p>
                {question.outcome === "BLOCKED"
                  ? t("ui.release.blockerDetail", {
                      blocker: question.blocker ?? t("ui.release.needsOwner"),
                    })
                  : t("ui.release.evidencePartial")}
              </p>
              <button type="button">{t(question.action)}</button>
              <HelpTooltip label={t(question.action)}>
                {t("ui.release.help.questionAction")}
              </HelpTooltip>
              <button className="secondary" type="button">
                {t("ui.review.note")}
              </button>
              <HelpTooltip label={t("ui.review.note")}>
                {t("ui.release.help.reportNote")}
              </HelpTooltip>
            </article>
          ))}
        </section>
        <ReleaseEvidenceBundle />
      </aside>
    </>
  );
}
