import type { Evidence } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { artifactHref, artifactKey, playwrightViewerHref, reviewArtifactCards, type ReviewArtifactCard } from "./artifactReviewCards";
import "./run-detail-artifacts.css";

export type RuntimeArtifact = Evidence["artifacts"][number];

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
  const reviewCards = reviewArtifactCards({ manifest, missingPlaywrightTraceReason, playwrightTrace, screenshots });

  if (reviewCards.length === 0 && otherArtifacts.length === 0 && manifest.length === 0) return null;

  return (
    <section>
      <h2>
        <HelpLabel help="Review evidence is the Evidence Bundle for this run: screenshots, Playwright trace, logs, and required artifacts that support or weaken the Report.">Review evidence</HelpLabel>
      </h2>
      <ArtifactSummary artifactStatus={artifactStatus} readyCount={reviewCards.filter((card) => card.status === "ready").length} total={reviewCards.length} />
      <ArtifactCards cards={reviewCards} />
      <ScreenshotStrip screenshots={screenshots} />
      <DebugManifest artifacts={otherArtifacts} manifest={manifest} />
    </section>
  );
}

function ArtifactSummary({ artifactStatus, readyCount, total }: { artifactStatus: Evidence["artifact_status"]; readyCount: number; total: number }) {
  return (
    <div className={`artifact-review-summary ${artifactStatus}`}>
      <strong>
        <HelpLabel help="Artifact status tells whether the Evidence Bundle is ready, partial, blocked, or missing. Partial evidence should lower confidence in the Report.">{artifactStatusLabel(artifactStatus)}</HelpLabel>
      </strong>
      <span>{String(readyCount)}/{String(total)} review artifacts ready</span>
    </div>
  );
}

function ArtifactCards({ cards }: { cards: ReviewArtifactCard[] }) {
  if (cards.length === 0) return null;

  return (
    <ul className="artifact-review-grid">
      {cards.map((card) => (
        <li className={card.status} key={card.key}>
          <div>
            <strong>{card.label}</strong>
            <span>{card.requirement} · {card.status}</span>
            {card.reason ? <small>{card.reason}</small> : null}
          </div>
          {card.actions.length > 0 ? <ArtifactActions actions={card.actions} /> : null}
        </li>
      ))}
    </ul>
  );
}

function ArtifactActions({ actions }: { actions: ReviewArtifactCard["actions"] }) {
  return (
    <div className="artifact-actions">
      {actions.map((action) => (
        <a href={action.href} key={action.label} target="_blank" rel="noreferrer">
          {action.label}
        </a>
      ))}
    </div>
  );
}

function ScreenshotStrip({ screenshots }: { screenshots: RuntimeArtifact[] }) {
  if (screenshots.length === 0) return null;

  return (
    <div className="shots evidence-shots">
      {screenshots.map((artifact, index) => <ScreenshotLink artifact={artifact} index={index} key={artifactKey(artifact, index)} />)}
    </div>
  );
}

function ScreenshotLink({ artifact, index }: { artifact: RuntimeArtifact; index: number }) {
  const href = artifact.url ? artifactHref(artifact.url) : null;
  if (!href) return <span>{artifact.path}</span>;

  return (
    <a href={href} target="_blank" rel="noreferrer">
      <img src={href} alt={artifact.name} />
      <span>{artifact.name}</span>
    </a>
  );
}

function DebugManifest({ artifacts, manifest }: { artifacts: RuntimeArtifact[]; manifest: Evidence["artifact_manifest"] }) {
  if (artifacts.length === 0 && manifest.length === 0) return null;

  return (
    <details className="artifact-debug-details">
      <summary>
        <HelpLabel label="Debug artifact manifest" help="The debug artifact manifest lists lower-level files captured by the runtime. It is useful for developer investigation but should not be the main reviewer interface.">
          {`Debug artifact manifest · ${String(manifest.length + artifacts.length)}`}
        </HelpLabel>
      </summary>
      <RuntimeFiles artifacts={artifacts} />
      <ManifestFiles manifest={manifest} />
    </details>
  );
}

function RuntimeFiles({ artifacts }: { artifacts: RuntimeArtifact[] }) {
  if (artifacts.length === 0) return null;

  return <ul className="files">{artifacts.map((artifact, index) => <RuntimeFile artifact={artifact} index={index} key={artifactKey(artifact, index)} />)}</ul>;
}

function RuntimeFile({ artifact }: { artifact: RuntimeArtifact; index: number }) {
  const label = `${artifact.name} (${artifact.kind})`;
  return <li>{artifact.url ? <a href={artifactHref(artifact.url)} target="_blank" rel="noreferrer">{label}</a> : <span>{label}</span>}</li>;
}

function ManifestFiles({ manifest }: { manifest: Evidence["artifact_manifest"] }) {
  if (manifest.length === 0) return null;

  return (
    <ul className="files artifact-manifest">
      {manifest.map((item) => <li key={item.artifact_id}><span>{item.label}</span><span className={`status ${item.status}`}>{item.status}</span>{item.object_key ? <code>{item.object_key}</code> : null}</li>)}
    </ul>
  );
}

function artifactStatusLabel(status: Evidence["artifact_status"]) {
  if (status === "ready") return "Review evidence ready";
  if (status === "warning") return "Review evidence partial";
  if (status === "blocked") return "Review evidence blocked";
  return "Review evidence missing";
}

export { isLangSmithTraceUrl } from "./traceUrls";
export { playwrightViewerHref };
