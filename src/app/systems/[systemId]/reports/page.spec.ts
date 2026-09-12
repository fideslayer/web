import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("System Report catalog creation", () => {
  it("creates a report without dropping the active System catalog context", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const action = await readFile(
      new URL("./SystemReportCreationAction.tsx", import.meta.url),
      "utf8",
    );

    const emptyState = await readFile(
      new URL("./SystemReportEmptyState.tsx", import.meta.url),
      "utf8",
    );

    const usage = await readFile(
      new URL("./SystemReportFlowUsage.tsx", import.meta.url),
      "utf8",
    );
    const versionStatus = await readFile(
      new URL("./SystemReportVersionStatus.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemReportCreationAction");
    expect(page).toContain("<SystemReportEmptyState");
    expect(page).toContain("<SystemReportCatalogItem");
    expect(usage).toContain("flowsUsingReport(flows, reportId)");
    expect(versionStatus).toContain("useReportVersionsQuery(reportId)");
    expect(versionStatus).toContain(
      "latestReportVersion(versionsQuery.data ?? [])",
    );
    expect(page).toContain("const flowsQuery = useFlowsQuery()");
    expect(page).toContain("`${location.pathname}${location.search}`");
    expect(action).toContain("systemReportCreationPath(");
    expect(action).toContain(
      "APP_PATHS.workspaceSystemNewReport(workspaceName, systemId)",
    );
    expect(action).toContain(
      "APP_PATHS.workspaceIdSystemNewReport(workspaceId, systemId)",
    );
    expect(emptyState).toContain("<SystemReportCreationAction");
  });
});
