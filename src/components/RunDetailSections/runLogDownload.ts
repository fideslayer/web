export const RUN_LOGS_TEXT_CONTENT_TYPE = "text/plain;charset=utf-8";

export function buildRunLogsText(logs: string[]) {
  return logs.join("\n");
}

export function downloadRunLogs(logs: string[], now = new Date()) {
  const filename = `fideslayer-run-logs-${now.toISOString().slice(0, 10)}.txt`;
  const blob = new Blob([buildRunLogsText(logs)], {
    type: RUN_LOGS_TEXT_CONTENT_TYPE,
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  try {
    anchor.download = filename;
    anchor.href = url;
    anchor.style.display = "none";
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}
