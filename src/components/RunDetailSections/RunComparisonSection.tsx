import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18n";

const actionLabel: Record<
  Evidence["comparison"]["recommended_action"],
  TranslationKey
> = {
  block_release: "ui.report.headlineBlocked",
  investigate: "ui.report.headlineInvestigate",
  manual_review: "wf.setup.review",
  no_action: "ui.review.accept",
  rerun: "ui.report.rerun",
};

export function RunComparisonSection({
  comparison,
}: {
  comparison: Evidence["comparison"];
}) {
  const { t } = useTranslation();
  return (
    <section>
      <h2>{t("ui.report.runContext")}</h2>
      <div className={`comparison-card ${comparison.verdict}`}>
        <strong>{comparison.verdict.replaceAll("_", " ")}</strong>
        <span>{comparison.comparison_status.replaceAll("_", " ")}</span>
        <span>
          {t("ui.report.manualActions")}:{" "}
          {t(actionLabel[comparison.recommended_action])}
        </span>
        {comparison.reason && (
          <small>{comparison.reason.replaceAll("_", " ")}</small>
        )}
      </div>
      <ComparisonSummaries comparison={comparison} />
      <MeaningfulChanges changes={comparison.meaningful_changes} />
      <EvidenceLinks links={comparison.evidence_links} />
    </section>
  );
}

function ComparisonSummaries({
  comparison,
}: {
  comparison: Evidence["comparison"];
}) {
  const { t } = useTranslation();
  const baseline = comparison.baseline_run;

  return (
    <div className="comparison-grid">
      <ComparisonSummary
        label={t("ui.report.started")}
        summary={comparison.current_run}
      />
      {baseline ? (
        <ComparisonSummary label={t("ui.report.finished")} summary={baseline} />
      ) : (
        <p className="muted">{t("ui.report.headlineIncomplete")}</p>
      )}
    </div>
  );
}

function ComparisonSummary({
  label,
  summary,
}: {
  label: string;
  summary: NonNullable<Evidence["comparison"]["baseline_run"]>;
}) {
  const { locale, t } = useTranslation();
  return (
    <p className="comparison-summary">
      <strong>{label}</strong>
      {`\n${t("ui.runs.summaryRun", { value: summary.run_id })}`}
      {`\n${t("ui.runs.summaryStatus", { value: summary.status })}`}
      {summary.agent_result === null
        ? ""
        : `\n${t("ui.runs.agentScore", { score: summary.agent_result.toLocaleString(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }) })}`}
      {summary.completed_at
        ? `\n${t("ui.runs.summaryCompleted", { value: summary.completed_at })}`
        : ""}
    </p>
  );
}

function MeaningfulChanges({
  changes,
}: {
  changes: Evidence["comparison"]["meaningful_changes"];
}) {
  const { t } = useTranslation();
  const missingValue = t("ui.report.headlineIncomplete");
  if (changes.length === 0)
    return <p className="muted">{t("ui.report.change")}</p>;

  return (
    <ul className="comparison-changes">
      {changes.map((change) => (
        <li key={`${change.change_type}-${change.label}`}>
          <strong>{change.label}</strong>
          <span>
            {change.baseline ?? missingValue} → {change.current ?? missingValue}
          </span>
        </li>
      ))}
    </ul>
  );
}

function EvidenceLinks({
  links,
}: {
  links: Evidence["comparison"]["evidence_links"];
}) {
  const { t } = useTranslation();
  if (links.length === 0) return null;

  return (
    <div className="quick-links">
      {links.map((link) => (
        <span key={link.label} className="comparison-link-group">
          {link.current_url && (
            <a href={link.current_url}>
              {t("ui.report.started")} {link.label}
            </a>
          )}
          {link.baseline_url && (
            <a href={link.baseline_url}>
              {t("ui.report.finished")} {link.label}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}
