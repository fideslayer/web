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
        <h2>Kubernetes logs</h2>
        <p className="muted-copy">
          Hidden from the release-review surface. QA can decide from Report answers, status, and Evidence Bundle; enable Dev Mode in User settings only for runtime debugging.
        </p>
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
