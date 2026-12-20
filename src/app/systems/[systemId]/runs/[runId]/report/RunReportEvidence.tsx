import type { ArtifactReference } from "../../../../../../apiTypes";
import { useRunReportText } from "./i18n/run-report.translation";

/** The evidence column: links to the Run's screenshots, video and logs. A section, not an aside: the app shell styles every aside as its sidebar. */
export function RunReportEvidence({
  manifest,
}: {
  manifest: ArtifactReference[];
}) {
  const t = useRunReportText();
  return (
    <section className="run-report-evidence">
      <h2 className="run-report-label">{t("ui.runReport.evidenceLabel")}</h2>
      {manifest.length > 0 ? (
        <ul>
          {manifest.map((artifact) => (
            <li key={artifact.artifact_id}>
              <a
                href={artifact.url ?? undefined}
                target="_blank"
                rel="noreferrer"
              >
                {artifact.label}
                <span className="run-report-sr-only">
                  {` (${t("ui.runReport.opensNewTab")})`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="run-report-muted">{t("ui.runReport.noEvidence")}</p>
      )}
    </section>
  );
}
