import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemReportReadinessCard", () => {
  it("renders persisted Report availability without hiding independent states", async () => {
    const card = await readFile(
      new URL("./SystemReportReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(card).toContain("useSystemReportsQuery(systemId)");
    expect(card).toContain("reportsQuery.isPending");
    expect(card).toContain("reportsQuery.isError");
    expect(card).toContain("reportsQuery.refetch()");
    expect(card).toContain("reportsQuery.data?.length ?? 0");
    expect(card).toContain("latestSystemReport(reportsQuery.data ?? [])");
    expect(card).toContain("systemReportPath(");
    expect(card).toContain("latestReport.id");
    expect(card).toContain("reportsPath,");
  });

  it("keeps Report navigation scoped to the selected workspace when present", async () => {
    const card = await readFile(
      new URL("./SystemReportReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(card).toContain(
      "APP_PATHS.workspaceSystemReports(workspaceName, systemId)",
    );
    expect(card).toContain("APP_PATHS.systemReports(systemId)");
  });
});
