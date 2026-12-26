import type { ArtifactList } from "../../../../../../components/RunArtifacts/artifact-rows";
import { RunArtifacts } from "../../../../../../components/RunArtifacts/RunArtifacts";
import { useRunReportText } from "./i18n/run-report.translation";

/** The evidence column: the Run's screenshots, video and logs. A section, not an aside: the app shell styles every aside as its sidebar. */
export function RunReportEvidence(list: ArtifactList) {
  const t = useRunReportText();
  return (
    <section className="run-report-evidence">
      <h2 className="run-report-label">{t("ui.runReport.evidenceLabel")}</h2>
      {list.rows.length > 0 || list.pending || list.failed ? (
        <RunArtifacts {...list} />
      ) : (
        <p className="run-report-muted">{t("ui.runReport.noEvidence")}</p>
      )}
    </section>
  );
}
