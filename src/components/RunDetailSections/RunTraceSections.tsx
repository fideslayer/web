import type { Evidence } from "../../api";

export function TraceStatusSection({ trace }: { trace: Evidence["trace"] }) {
  return (
    <section>
      <h2>Trace status</h2>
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
      <h2>Run Timeline</h2>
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
