export function filterRunLogs(logs: string[], query: string): string[] {
  const needle = query.trim().toLowerCase();
  return needle
    ? logs.filter((entry) => entry.toLowerCase().includes(needle))
    : logs;
}
