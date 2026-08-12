import type { Validation } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { validationTitle } from "./releaseReviewModel";

export function ReleaseReviewHero({
  reportState,
  validation,
}: {
  reportState: string;
  validation: Validation | null;
}) {
  const { t } = useTranslation();

  return (
    <>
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
            ? `${validation.environment_key} · ${validation.flow_ids.length} ${t("wf.setup.flows")} · ${validation.run_ids.length} ${t("ui.runs.title")}`
            : t("wf.setup.reviewDescription")}
        </span>
      </section>
    </>
  );
}
