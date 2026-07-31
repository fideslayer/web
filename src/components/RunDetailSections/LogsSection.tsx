export function LogsSection({
  devMode = false,
  isKubernetesRuntime = false,
  logs,
  onEnableDevMode,
}: {
  devMode?: boolean;
  isKubernetesRuntime?: boolean;
  logs: string[];
  onEnableDevMode?: () => void;
}) {
  if (logs.length === 0) return null;

  if (isKubernetesRuntime && !devMode) {
    return (
      <section>
        <h2>Kubernetes logs</h2>
        <p className="muted-copy">
          Hidden from the release-review surface. QA can decide from Report answers, status, and Evidence Bundle; enable Dev Mode only for runtime debugging.
        </p>
        <button className="secondary" type="button" onClick={onEnableDevMode}>
          Enable Dev Mode to view Kubernetes logs
        </button>
      </section>
    );
  }

  return (
    <section>
      <h2>{isKubernetesRuntime ? "Kubernetes logs (Dev Mode)" : "Logs"}</h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}
