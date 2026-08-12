import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import type { CoverageRow } from "./releaseReviewModel";

export function ReleaseReviewCoverage({ rows }: { rows: CoverageRow[] }) {
  const { t } = useTranslation();

  return (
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
        <a
          className="coverage-row"
          href={APP_PATHS.run(row.runId)}
          key={row.runId}
        >
          <div>
            <strong>{row.flowName}</strong>
            <p>{row.goal}</p>
          </div>
          <span className={`coverage-status ${row.outcome.toLowerCase()}`}>
            {row.outcome}
          </span>
          <span>{row.blocker}</span>
          <span>
            {row.artifacts} {t("ui.report.requiredEvidence")}
          </span>
          <span>{row.nextStep}</span>
        </a>
      ))}
    </section>
  );
}
