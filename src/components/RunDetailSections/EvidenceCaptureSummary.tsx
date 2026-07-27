import type { Evidence } from "../../api";

export function EvidenceCaptureSummary({ summary }: { summary: Evidence["artifact_summary"] }) {
  if (summary.length === 0) return null;

  const missingCount = summary.filter((item) => item.status === "missing").length;

  return (
    <section>
      <h2>Evidence capture</h2>
      <p className={missingCount > 0 ? "capture-state missing" : "capture-state ready"}>
        {missingCount > 0
          ? `${missingCount} expected evidence artifact${missingCount === 1 ? " is" : "s are"} missing.`
          : "All expected evidence artifacts are ready."}
      </p>
      <ul className="capture-list">
        {summary.map((item) => (
          <li key={item.kind} className={`capture-item ${item.status}`}>
            <span>
              <strong>{item.label}</strong>
              {item.reason && <small>{item.reason}</small>}
            </span>
            {item.url ? (
              <a href={artifactHref(item.url)} target="_blank" rel="noreferrer">
                Open
              </a>
            ) : (
              <em>{item.status === "ready" ? "Ready" : "Missing"}</em>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function artifactHref(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url.startsWith("/") ? url : `/${url}`;
}
