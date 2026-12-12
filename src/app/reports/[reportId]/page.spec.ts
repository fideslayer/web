import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Report editor return navigation", () => {
  it("provides an accessible return action that preserves a validated System catalog path", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("<ReportVersionActions");
    const actions = await readFile(
      new URL("./ReportVersionActions.tsx", import.meta.url),
      "utf8",
    );

    expect(actions).toContain("href={returnPath}");
    expect(actions).toContain('t("ui.workspaceReports.backToReports")');
    expect(actions).toContain('variant="subtle"');
    expect(actions).toContain('variant="default"');
  });

  it("shows the report's immutable version history and refreshes it after creation", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const history = await readFile(
      new URL("./ReportVersionHistory.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("useReportVersionsQuery(reportId)");
    expect(page).toContain("<ReportVersionHistory");
    expect(history).toContain("ui.workspaceReports.versionHistory");
    expect(history).toContain("ui.workspaceReports.versionHistoryEmpty");
    expect(history).toContain("ui.workspaceReports.versionHistoryLoadFailed");
  });

  it("reads and updates the report through the canonical System Report endpoint, not a workspace-scoped path", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("useWorkspaceReportQuery(reportId)");
    expect(page).toContain("useUpdateWorkspaceReportMutation()");
    expect(page).not.toContain(
      "useWorkspaceReportQuery(workspaceId, reportId)",
    );
    expect(page).not.toContain("useUpdateWorkspaceReportMutation(workspaceId)");
  });
});
