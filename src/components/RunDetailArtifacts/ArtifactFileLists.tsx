import type { Evidence } from "../../api";
import { useArtifactLoad } from "../../artifact-access/artifact-access";
import { useTranslation } from "../../i18n";
import { ArtifactFailureNote } from "../ArtifactMedia/ArtifactFailureNote";
import { ArtifactLink } from "../ArtifactLink/ArtifactLink";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { artifactHref, artifactKey } from "./artifactReviewCards";
import type { RuntimeArtifact } from "./RunDetailArtifacts";

export function ScreenshotStrip({
  screenshots,
}: {
  screenshots: RuntimeArtifact[];
}) {
  if (screenshots.length === 0) return null;

  return (
    <div className="shots evidence-shots">
      {screenshots.map((artifact, index) => (
        <ScreenshotLink
          artifact={artifact}
          index={index}
          key={artifactKey(artifact, index)}
        />
      ))}
    </div>
  );
}

function ScreenshotLink({
  artifact,
  index,
}: {
  artifact: RuntimeArtifact;
  index: number;
}) {
  const href = artifact.url ? artifactHref(artifact.url) : null;
  const { source, failed } = useArtifactLoad(href);
  if (!href) return <span>{artifact.path}</span>;

  return (
    <>
      <ArtifactLink url={href} target="_blank" rel="noreferrer">
        {source ? <img src={source} alt={artifact.name} /> : null}
        <span>{artifact.name}</span>
      </ArtifactLink>
      {failed ? <ArtifactFailureNote failure={failed} /> : null}
    </>
  );
}

export function DebugManifest({
  artifacts,
  manifest,
}: {
  artifacts: RuntimeArtifact[];
  manifest: Evidence["artifact_manifest"];
}) {
  const { t } = useTranslation();
  if (artifacts.length === 0 && manifest.length === 0) return null;

  return (
    <details className="artifact-debug-details">
      <summary>
        <HelpLabel
          label={t("ui.report.evidenceDetails")}
          help={t("ui.report.evidenceDetails")}
        >
          {`${t("ui.report.evidenceDetails")} · ${String(manifest.length + artifacts.length)}`}
        </HelpLabel>
      </summary>
      <RuntimeFiles artifacts={artifacts} />
      <ManifestFiles manifest={manifest} />
    </details>
  );
}

function RuntimeFiles({ artifacts }: { artifacts: RuntimeArtifact[] }) {
  if (artifacts.length === 0) return null;

  return (
    <ul className="files">
      {artifacts.map((artifact, index) => (
        <RuntimeFile
          artifact={artifact}
          index={index}
          key={artifactKey(artifact, index)}
        />
      ))}
    </ul>
  );
}

function RuntimeFile({
  artifact,
}: {
  artifact: RuntimeArtifact;
  index: number;
}) {
  const label = `${artifact.name} (${artifact.kind})`;
  return (
    <li>
      {artifact.url ? (
        <ArtifactLink
          url={artifactHref(artifact.url)}
          target="_blank"
          rel="noreferrer"
        >
          {label}
        </ArtifactLink>
      ) : (
        <span>{label}</span>
      )}
    </li>
  );
}

function ManifestFiles({
  manifest,
}: {
  manifest: Evidence["artifact_manifest"];
}) {
  if (manifest.length === 0) return null;

  return (
    <ul className="files artifact-manifest">
      {manifest.map((item) => (
        <li key={item.artifact_id}>
          <span>{item.label}</span>
          <span className={`status ${item.status}`}>{item.status}</span>
          {item.object_key ? <code>{item.object_key}</code> : null}
        </li>
      ))}
    </ul>
  );
}
