import type { SystemReport } from "../../../../apiTypes";

export function latestSystemReport(
  reports: SystemReport[],
): SystemReport | undefined {
  let latest: SystemReport | undefined;

  for (const report of reports) {
    if (
      !latest ||
      Date.parse(report.updated_at) > Date.parse(latest.updated_at)
    ) {
      latest = report;
    }
  }

  return latest;
}
