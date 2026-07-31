import type { ReadinessEntry } from "./DogfoodResultSections";

export function EvidenceGapCallout({ items }: { items: ReadinessEntry[] }) {
  const gaps = evidenceGaps(items);
  if (gaps.length === 0) {
    return (
      <div className="evidence-gap-callout ready">
        <strong>Decision-ready evidence</strong>
      </div>
    );
  }

  const primaryGap = gaps[0];

  return (
    <div className="evidence-gap-callout needs-evidence">
      <div>
        <strong>{String(gaps.length)} gap{gaps.length === 1 ? "" : "s"}</strong>
        <span>{primaryGap.label}</span>
      </div>
      <details>
        <summary>Why</summary>
        <p>{gapCopy(primaryGap)}</p>
        {gaps.length > 1 ? <p>{String(gaps.length - 1)} more evidence gap{gaps.length === 2 ? "" : "s"} in details.</p> : null}
      </details>
    </div>
  );
}

function evidenceGaps(items: ReadinessEntry[]) {
  return items.filter((item) => item.requirement !== "optional" && ["missing", "blocked", "warning"].includes(item.status));
}

function gapCopy(item: ReadinessEntry) {
  if (item.reason) return item.reason;
  if (item.status === "warning") return "Available with warnings.";
  if (item.status === "blocked") return "Blocked; rerun or restore capture.";
  return "Missing; rerun or restore capture.";
}
