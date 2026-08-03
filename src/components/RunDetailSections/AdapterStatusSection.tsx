import type { Evidence } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

const statusLabel: Record<Evidence["adapter_status"]["adapter_status"], string> = {
  available: "Available",
  degraded: "Degraded",
  unavailable: "Unavailable",
  not_applicable: "Not applicable",
};

export function AdapterStatusSection({ status }: { status: Evidence["adapter_status"] }) {
  return (
    <section>
      <h2>
        <HelpLabel help="Adapter status describes whether the runtime adapter could start, monitor, and collect artifacts for this run. Degraded adapter state can explain missing evidence or failed startup.">
          Adapter status
        </HelpLabel>
      </h2>
      <div className={`adapter-status ${status.adapter_status}`}>
        <strong>{statusLabel[status.adapter_status]}</strong>
        <span>
          {status.job_status === "not_applicable"
            ? "Kubernetes status unavailable"
            : `Job ${status.job_status.replaceAll("_", " ")}`}
        </span>
        <small>Artifacts {status.artifact_status.replaceAll("_", " ")}</small>
      </div>
      <dl className="adapter-status-grid">
        {status.namespace && (
          <>
            <dt>Namespace</dt>
            <dd>{status.namespace}</dd>
          </>
        )}
        {status.job_name && (
          <>
            <dt>Job</dt>
            <dd>{status.job_name}</dd>
          </>
        )}
        {status.pod_status_summary && (
          <>
            <dt>Pod status</dt>
            <dd>{status.pod_status_summary}</dd>
          </>
        )}
        {status.reason && (
          <>
            <dt>Reason</dt>
            <dd>{status.reason.replaceAll("_", " ")}</dd>
          </>
        )}
        {status.message && (
          <>
            <dt>Message</dt>
            <dd>{status.message}</dd>
          </>
        )}
        {status.last_transition_at && (
          <>
            <dt>Last transition</dt>
            <dd>{status.last_transition_at}</dd>
          </>
        )}
      </dl>
      {status.diagnostic_refs.length > 0 && (
        <ul className="diagnostic-refs">
          {status.diagnostic_refs.map((ref) => (
            <li key={ref}>{ref}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
