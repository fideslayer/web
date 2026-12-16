import { openArtifact } from "../../artifact-access";
import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function TraceStatusSection({ trace }: { trace: Evidence["trace"] }) {
  const { t } = useTranslation();
  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <p className="report">
        {t("ui.report.runContext")}: {trace.trace_status}
        {trace.trace_status_reason ? `\n${trace.trace_status_reason}` : ""}
        {"\n"}
        {t("ui.report.evidenceDetails")}: {trace.remote_trace_export_status}
        {trace.remote_trace_export_status_reason
          ? `\n${trace.remote_trace_export_status_reason}`
          : ""}
        {"\n"}
        {t("ui.report.runTiming")}: {trace.trace_correlation_status}
        {trace.trace_correlation_status_reason
          ? `\n${trace.trace_correlation_status_reason}`
          : ""}
        {trace.trace_id ? `\ntrace id: ${trace.trace_id}` : ""}
        {trace.harness_job_id
          ? `\nharness job id: ${trace.harness_job_id}`
          : ""}
      </p>
    </section>
  );
}

export function RunTimeline({
  timeline,
}: {
  timeline: Evidence["run_timeline"];
}) {
  const { t } = useTranslation();
  if (timeline.length === 0) return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.runTiming")}>
          {t("ui.report.runTiming")}
        </HelpLabel>
      </h2>
      <ol className="timeline-list">
        {timeline.map((event) => (
          <li key={`${event.event_type}-${event.source}-${event.label}`}>
            <strong>{event.label}</strong>
            <span>{event.source.replaceAll("_", " ")}</span>
            {event.detail && <small>{event.detail}</small>}
            {event.artifact_url && (
              <a
                href={event.artifact_url}
                target="_blank"
                rel="noreferrer"
                onClick={(event_) => {
                  event_.preventDefault();
                  openArtifact(event.artifact_url ?? "");
                }}
              >
                {t("ui.report.openArtifact")}
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
