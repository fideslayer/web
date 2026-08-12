import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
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
        <HelpLabel
          help={t("ui.report.evidenceDetails")}
          label={t("ui.report.evidenceDetails")}
        >
          {`${t("ui.report.evidenceDetails")} · ${String(manifest.length + artifacts.length)}`}
        </HelpLabel>
      </summary>
      {artifacts.length > 0 ? (
        <ul className="files">
          {artifacts.map((artifact, index) => {
            const label = `${artifact.name} (${artifact.kind})`;
            return (
              <li key={artifactKey(artifact, index)}>
                {artifact.url ? (
                  <a
                    href={artifactHref(artifact.url)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {label}
                  </a>
                ) : (
                  <span>{label}</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
      {manifest.length > 0 ? (
        <ul className="files artifact-manifest">
          {manifest.map((item) => (
            <li key={item.artifact_id}>
              <span>{item.label}</span>
              <span className={`status ${item.status}`}>{item.status}</span>
              {item.object_key ? <code>{item.object_key}</code> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </details>
  );
}
