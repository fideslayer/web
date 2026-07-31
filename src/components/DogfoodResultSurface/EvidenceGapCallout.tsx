import type { ReadinessEntry } from "./DogfoodResultSections";

export function EvidenceGapCallout({ items }: { items: ReadinessEntry[] }) {
  const gaps = evidenceGaps(items);
  if (gaps.length === 0) {
    return (
      <div className="evidence-gap-callout ready">
        <strong>Evidence is decision-ready</strong>
        <p>All required review evidence is available for the release owner.</p>
      </div>
    );
  }

  return (
    <div className="evidence-gap-callout needs-evidence">
      <strong>{gapHeadline(gaps.length)}</strong>
      <p>{nextAction(gaps)}</p>
      <ul>
        {gaps.slice(0, 3).map((item) => (
          <li key={item.key}>
            <span>{item.label}</span>
            <em>{gapCopy(item)}</em>
            {item.url && <a href={item.url}>Open artifact</a>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function evidenceGaps(items: ReadinessEntry[]) {
  return items.filter((item) => item.status === "missing" || item.status === "blocked" || item.status === "warning");
}

function gapHeadline(count: number) {
  return count === 1 ? "1 evidence gap blocks full confidence" : `${String(count)} evidence gaps block full confidence`;
}

function nextAction(gaps: ReadinessEntry[]) {
  const missing = gaps.find((item) => item.status === "missing" || item.status === "blocked");
  if (missing) return `Resolve ${missing.label} before treating this as a complete Evidence Bundle.`;
  return "Review the warnings before recording a Go decision.";
}

function gapCopy(item: ReadinessEntry) {
  if (item.reason) return item.reason;
  if (item.status === "warning") return "Available with warnings; review before release.";
  if (item.status === "blocked") return "Blocked; rerun or restore capture before release.";
  return "Missing; rerun or restore capture before release.";
}
