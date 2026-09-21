import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("New Report System handoff", () => {
  it("offers the newly created report to a Flow in the validated source System", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemReportCreationContext(");
    expect(page).toContain("namedWorkspaceSystemFlowCreationPath(");
    expect(page).toContain("APP_PATHS.newSystemFlowWithReport(");
    expect(page).toContain('t("ui.system.reportsUseInFlow")');
    expect(page).toContain('t("ui.workspaceReports.backToReports")');
  });

  it("confirms creation and offers a scoped link to the new report", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain('role="status"');
    expect(page).toContain('t("ui.workspaceReports.created")');
    expect(page).toContain('t("ui.workspaceReports.createdDescription"');
    expect(page).toContain("workspaceSystemReportPath(");
    expect(page).toContain("namedWorkspaceSystemReportPath(");
    expect(page).toContain("systemReportPath(");
    expect(page).toContain('t("ui.workspaceReports.view")');
  });
});
