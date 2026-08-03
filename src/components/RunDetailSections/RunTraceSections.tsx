import type { Evidence } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function TraceStatusSection({ trace }: { trace: Evidence["trace"] }) {
  return (
    <section>
      <h2>
        <HelpLabel help="Trace status explains whether the run captured local traces, exported remote traces, and correlated them to this Report. Missing traces can make Evidence incomplete.">
          Trace status
        </HelpLabel>
      </h2>
      <p className="report">
        local trace: {trace.trace_status}
        {trace.trace_status_reason ? `\n${trace.trace_status_reason}` : ""}
        {"\n"}
        remote export: {trace.remote_trace_export_status}
        {trace.remote_trace_export_status_reason ? `\n${trace.remote_trace_export_status_reason}` : ""}
        {"\n"}
        correlation: {trace.trace_correlation_status}
        {trace.trace_correlation_status_reason ? `\n${trace.trace_correlation_status_reason}` : ""}
        {trace.trace_id ? `\ntrace id: ${trace.trace_id}` : ""}
        {trace.harness_job_id ? `\nharness job id: ${trace.harness_job_id}` : ""}
      </p>
    </section>
  );
}

export function RunTimeline({ timeline }: { timeline: Evidence["run_timeline"] }) {
  if (timeline.length === 0) return null;

  return (
    <section>
      <h2>
        <HelpLabel help="Run Timeline orders review-relevant runtime events and evidence links so a reviewer can understand what happened before trusting the Report.">
          Run Timeline
        </HelpLabel>
      </h2>
      <ol className="timeline-list">
        {timeline.map((event) => (
          <li key={`${event.event_type}-${event.source}-${event.label}`}>
            <strong>{event.label}</strong>
            <span>{event.source.replaceAll("_", " ")}</span>
            {event.detail && <small>{event.detail}</small>}
            {event.artifact_url && (
              <a href={event.artifact_url} target="_blank" rel="noreferrer">
                Open evidence
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
