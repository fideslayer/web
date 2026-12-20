import type { Flow, Run } from "../../../../../../api";

const CSV_CONTENT_TYPE = "text/csv;charset=utf-8";
const CSV_HEADERS = [
  "Run ID",
  "Flow",
  "Status",
  "Environment",
  "Human review",
  "Created at (UTC)",
  "Finished at (UTC)",
];

export function buildRunHistoryCsv(runs: Run[], flows: Flow[]) {
  const flowNamesById = new Map(flows.map((flow) => [flow.id, flow.name]));
  const rows = runs.map((run) => [
    run.id,
    flowNamesById.get(run.flow_id) ?? run.flow_id,
    run.status,
    run.environment_key ?? "",
    run.review_decision ?? "unreviewed",
    run.created_at,
    run.finished_at ?? "",
  ]);

  return [CSV_HEADERS, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n");
}

export function downloadRunHistoryCsv(
  runs: Run[],
  flows: Flow[],
  now = new Date(),
) {
  const filename = `fideslayer-run-history-${now.toISOString().slice(0, 10)}.csv`;
  const blob = new Blob([buildRunHistoryCsv(runs, flows)], {
    type: CSV_CONTENT_TYPE,
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.download = filename;
  anchor.href = url;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function escapeCsvValue(value: string) {
  const formulaSafeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${formulaSafeValue.replaceAll('"', '""')}"`;
}
