export type RunLogSeverity = "all" | "error" | "warning";

function hasSeverity(entry: string, severity: Exclude<RunLogSeverity, "all">) {
  const pattern =
    severity === "error"
      ? /\b(error|fatal|exception|failed|failure)\b/i
      : /\bwarn(ing)?\b/i;
  return pattern.test(entry);
}

export function filterRunLogs(
  logs: string[],
  query: string,
  severity: RunLogSeverity = "all",
): string[] {
  const needle = query.trim().toLowerCase();
  return logs.filter(
    (entry) =>
      (needle.length === 0 || entry.toLowerCase().includes(needle)) &&
      (severity === "all" || hasSeverity(entry, severity)),
  );
}
