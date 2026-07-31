import type { ReadinessEntry } from "./DogfoodResultSections";

export function EvidenceProgress({ items }: { items: ReadinessEntry[] }) {
  const progress = evidenceProgress(items);
  const percentLabel = String(progress.percent);

  return (
    <>
      <div className="evidence-progress-header">
        <div>
          <h3>Evidence Bundle readiness</h3>
          <p>{progress.copy}</p>
        </div>
        <strong>{percentLabel}%</strong>
      </div>
      <div
        className={`evidence-progress ${progress.tone}`}
        role="progressbar"
        aria-label="Evidence Bundle readiness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
      >
        <span style={{ width: `${percentLabel}%` }} />
      </div>
    </>
  );
}

function evidenceProgress(items: ReadinessEntry[]) {
  const reviewItems = items.filter((item) => item.requirement !== "optional");
  const total = reviewItems.length;
  const ready = reviewItems.filter((item) => item.status === "ready").length;
  const blocked = reviewItems.some((item) => item.status === "blocked" || item.status === "missing");
  const warning = reviewItems.some((item) => item.status === "warning");
  const percent = total === 0 ? 0 : Math.round((ready / total) * 100);
  let tone = "ready";
  if (blocked) tone = "blocked";
  else if (warning) tone = "warning";
  const copy = total === 0 ? "No review evidence requirements discovered yet." : `${String(ready)}/${String(total)} required evidence items ready`;

  return { copy, percent, tone };
}
