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
    const paths = await readFile(
      new URL("./created-report-path.ts", import.meta.url),
      "utf8",
    );
    expect(page).toContain("createdReportPath(");
    expect(paths).toContain("workspaceSystemReportPath(");
    expect(paths).toContain("namedWorkspaceSystemReportPath(");
    expect(paths).toContain("systemReportPath(");
    expect(page).toContain('t("ui.workspaceReports.view")');
  });

  it("requires an owning System before creating a report outside a System context", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("useCreateWorkspaceReportMutation(systemId)");
    expect(page).toContain(
      "creationContext?.systemId ?? routeSystemId ?? selectedSystemId",
    );
    expect(page).toContain("useSystemsQuery(");
    expect(page).toContain("{systemId ? (\n          <WorkspaceReportForm");
    expect(page).not.toContain("useCreateWorkspaceReportMutation(workspaceId)");
  });
});
