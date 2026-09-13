import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("New Report System handoff", () => {
  it("offers the newly created report to a Flow in the validated source System", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemReportCreationContext(");
    expect(page).toContain("systemReportCreationRouteContext(");
    expect(page).toContain("APP_PATHS.newSystemFlowWithReport(");
    expect(page).toContain('t("ui.system.reportsUseInFlow")');
    expect(page).toContain('t("ui.workspaceReports.backToReports")');
  });
});
