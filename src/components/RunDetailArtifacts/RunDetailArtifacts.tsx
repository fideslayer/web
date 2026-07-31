import type { Evidence } from "../../api";

export function RunArtifacts({
  artifacts,
  manifest,
  artifactStatus,
  missingPlaywrightTraceReason,
}: {
  artifacts: Evidence["artifacts"];
  manifest: Evidence["artifact_manifest"];
  artifactStatus: Evidence["artifact_status"];
  missingPlaywrightTraceReason?: string | null;
}) {
  const playwrightTrace = artifacts.find((artifact) => artifact.kind === "playwright-trace");
  const screenshots = artifacts.filter((artifact) => artifact.kind === "screenshot");
  const otherArtifacts = artifacts.filter((artifact) => artifact.kind !== "playwright-trace" && artifact.kind !== "screenshot");

  if (!playwrightTrace && screenshots.length === 0 && otherArtifacts.length === 0 && !missingPlaywrightTraceReason) {
    return null;
  }

  return (
    <section>
      <h2>Artifacts</h2>
      <p className={`artifact-storage ${artifactStatus}`}>
        Durable artifact status: {artifactStatus.replaceAll("_", " ")}
      </p>
      {manifest.length > 0 && (
        <ul className="files artifact-manifest">
          {manifest.slice(0, 5).map((item) => (
            <li key={item.artifact_id}>
              <span>{item.label}</span>
              <span className={`status ${item.status}`}>{item.status}</span>
              {item.object_key && <code>{item.object_key}</code>}
            </li>
          ))}
        </ul>
      )}
      {playwrightTrace && <PlaywrightTraceArtifact artifact={playwrightTrace} />}
      {!playwrightTrace && missingPlaywrightTraceReason && (
        <p className="report">
          Native Playwright trace: missing
          {"\n"}
          {missingPlaywrightTraceReason}
        </p>
      )}
      {screenshots.length > 0 && (
        <div className="shots">
          {screenshots.map((artifact, index) => {
            const href = artifact.url ? artifactHref(artifact.url) : null;
            const key = artifactKey(artifact, index);
            return href ? (
              <a key={key} href={href} target="_blank" rel="noreferrer">
                <img src={href} alt={artifact.name} />
                <span>{artifact.name}</span>
              </a>
            ) : (
              <span key={key}>{artifact.path}</span>
            );
          })}
        </div>
      )}
      {otherArtifacts.length > 0 && (
        <ul className="files">
          {otherArtifacts.map((artifact, index) => (
            <li key={artifactKey(artifact, index)}>
              {artifact.url ? (
                <a href={artifactHref(artifact.url)} target="_blank" rel="noreferrer">
                  {artifact.name} ({artifact.kind})
                </a>
              ) : (
                <span>{artifact.name} ({artifact.kind})</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PlaywrightTraceArtifact({ artifact }: { artifact: Evidence["artifacts"][number] }) {
  if (!artifact.url) return <p className="report">Playwright trace: {artifact.path}</p>;

  const href = artifactHref(artifact.url);
  const viewerHref = playwrightViewerHref(artifact.url);

  return (
    <div className="trace-artifact">
      <p className="report">
        Playwright trace: {artifact.name}
        {"\n"}
        <a href={viewerHref} target="_blank" rel="noreferrer">
          Open in Playwright trace viewer
        </a>
        {" · "}
        <a href={href} target="_blank" rel="noreferrer">
          Download trace.zip
        </a>
      </p>
      <div className="trace-viewer-frame">
        <iframe
          title={`Playwright trace viewer: ${artifact.name}`}
          src={viewerHref}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}

function artifactHref(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url.startsWith("/") ? url : `/${url}`;
}

function artifactKey(artifact: Evidence["artifacts"][number], index: number) {
  return artifact.path || artifact.url || `${artifact.kind}:${artifact.name}:${String(index)}`;
}

export function playwrightViewerHref(url: string) {
  const href = artifactHref(url);
  const absoluteHref = typeof window === "undefined" ? href : new URL(href, window.location.origin).href;
  return `https://trace.playwright.dev/?trace=${encodeURIComponent(absoluteHref)}`;
}

export function isLangSmithTraceUrl(url: string) {
  return url.includes("/r/") || url.includes("/traces/");
}
