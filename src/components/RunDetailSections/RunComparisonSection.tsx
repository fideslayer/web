import type { Evidence } from "../../api";

const actionLabel: Record<Evidence["comparison"]["recommended_action"], string> = {
  block_release: "Block validation",
  investigate: "Investigate",
  manual_review: "Manual review",
  no_action: "No action",
  rerun: "Rerun",
};

export function RunComparisonSection({ comparison }: { comparison: Evidence["comparison"] }) {
  return (
    <section>
      <h2>Run comparison</h2>
      <div className={`comparison-card ${comparison.verdict}`}>
        <strong>{comparison.verdict.replaceAll("_", " ")}</strong>
        <span>{comparison.comparison_status.replaceAll("_", " ")}</span>
        <span>action: {actionLabel[comparison.recommended_action]}</span>
        {comparison.reason && <small>{comparison.reason.replaceAll("_", " ")}</small>}
      </div>
      <ComparisonSummaries comparison={comparison} />
      <MeaningfulChanges changes={comparison.meaningful_changes} />
      <EvidenceLinks links={comparison.evidence_links} />
    </section>
  );
}

function ComparisonSummaries({ comparison }: { comparison: Evidence["comparison"] }) {
  const baseline = comparison.baseline_run;

  return (
    <div className="comparison-grid">
      <ComparisonSummary label="Current" summary={comparison.current_run} />
      {baseline ? (
        <ComparisonSummary label="Baseline" summary={baseline} />
      ) : (
        <p className="muted">No compatible completed baseline yet.</p>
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
  return (
    <p className="comparison-summary">
      <strong>{label}</strong>
      {`\nrun: ${summary.run_id}`}
      {`\nstatus: ${summary.status}`}
      {summary.agent_result === null ? "" : `\nagent score: ${summary.agent_result.toFixed(2)}`}
      {summary.completed_at ? `\ncompleted: ${summary.completed_at}` : ""}
    </p>
  );
}

function MeaningfulChanges({ changes }: { changes: Evidence["comparison"]["meaningful_changes"] }) {
  if (changes.length === 0) return <p className="muted">No meaningful changes detected.</p>;

  return (
    <ul className="comparison-changes">
      {changes.map((change) => (
        <li key={`${change.change_type}-${change.label}`}>
          <strong>{change.label}</strong>
          <span>{change.baseline ?? "n/a"} → {change.current ?? "n/a"}</span>
        </li>
      ))}
    </ul>
  );
}

function EvidenceLinks({ links }: { links: Evidence["comparison"]["evidence_links"] }) {
  if (links.length === 0) return null;

  return (
    <div className="quick-links">
      {links.map((link) => (
        <span key={link.label} className="comparison-link-group">
          {link.current_url && <a href={link.current_url}>Current {link.label}</a>}
          {link.baseline_url && <a href={link.baseline_url}>Baseline {link.label}</a>}
        </span>
      ))}
    </div>
  );
}
