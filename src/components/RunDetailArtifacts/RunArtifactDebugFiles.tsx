import { useTranslation } from "../../i18n";
import type { Evidence } from "../../api";
import { artifactHref, artifactKey } from "./artifactReviewCards";
import type { RuntimeArtifact } from "./RunDetailArtifacts";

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
        {`${t("ui.run.debugArtifacts")} · ${String(manifest.length + artifacts.length)}`}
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
        <a href={artifactHref(artifact.url)} target="_blank" rel="noreferrer">
          {label}
        </a>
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
