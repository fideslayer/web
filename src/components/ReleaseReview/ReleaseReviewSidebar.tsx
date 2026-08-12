import { useTranslation } from "../../i18n";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import type { ReleaseQuestion } from "./ReleaseReview";

export function ReleaseReviewSidebar({
  questions,
}: {
  questions: ReleaseQuestion[];
}) {
  const { t } = useTranslation();

  return (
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
    </aside>
  );
}
