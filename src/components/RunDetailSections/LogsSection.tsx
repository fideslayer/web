import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function LogsSection({
  devMode = false,
  isKubernetesRuntime = false,
  logs,
}: {
  devMode?: boolean;
  isKubernetesRuntime?: boolean;
  logs: string[];
}) {
  if (logs.length === 0) return null;

  if (isKubernetesRuntime && !devMode) {
    return (
      <section>
        <h2>
          <HelpLabel help="Kubernetes logs are hidden unless Dev Mode is enabled because non-technical reviewers should decide from the Report and Evidence Bundle, not raw infrastructure output.">
            Kubernetes logs
          </HelpLabel>
        </h2>
        <p className="muted-copy">
          Hidden from the Validation Review surface. QA can decide from Report answers, status, and Evidence Bundle; enable Dev Mode in User settings only for runtime debugging.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h2>
        <HelpLabel help="Logs expose raw runtime/debug output for developers. They can explain failures, but the reviewer-facing evidence remains the Report and Evidence Bundle.">
          {isKubernetesRuntime ? "Kubernetes logs (Dev Mode)" : "Logs"}
        </HelpLabel>
      </h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}
