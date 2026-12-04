import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("System Flow catalog", () => {
  it("uses one Workspace-scoped creation path in the header and empty state", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      "newSystemFlowPath(workspaceName, workspaceId, systemId)",
    );
    expect(page.match(/href=\{newFlowPath\}/g)).toHaveLength(2);
  });

  it("keeps the empty state actionable without guessing an unavailable Workspace", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain('t("ui.system.flowsEmptyTitle")');
    expect(page).toContain('t("ui.system.flowsWorkspaceRequired")');
  });

  it("starts the selected Flow and opens its Run in the current System scope", async () => {
    const actions = await readFile(
      new URL("FlowCatalogRunActions.tsx", import.meta.url),
      "utf8",
    );

    expect(actions).toContain("useStartRunMutation");
    expect(actions).toContain(
      "systemRunDetailPath(workspaceName, systemId, run.id)",
    );
    expect(actions).toContain("startRunMutation.mutateAsync({ flowId })");
  });

  it("preserves the filtered catalog location while opening a Flow", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const actions = await readFile(
      new URL("FlowCatalogRunActions.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("returnTo={`${pathname}${search}`}");
    expect(actions).toContain(
      "systemFlowPath(workspaceName, flowId, returnTo)",
    );
    expect(actions).toContain(
      "runSetupPathForFlow(workspaceName, flowId, returnTo)",
    );
  });

  it("keeps a recoverable start failure visible without navigating away", async () => {
    const actions = await readFile(
      new URL("FlowCatalogRunActions.tsx", import.meta.url),
      "utf8",
    );

    expect(actions).toContain("setStartRunError");
    expect(actions).toContain('role="alert"');
    expect(actions).toContain('t("ui.system.flowsStartRunFailed")');
    expect(actions).toContain('t("ui.system.flowsStartRunRetry")');
  });

  it("shows selected Report rules and preserves the catalog return route", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const rules = await readFile(
      new URL("FlowCatalogReportRules.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("useSystemReportsQuery(systemId)");
    expect(page).toContain("<FlowCatalogReportRules");
    expect(page).toContain("returnTo={`${pathname}${search}`}");
    expect(rules).toContain(
      "systemReportPath(workspaceName, report.id, returnTo)",
    );
    expect(rules).toContain('t("ui.system.flowReportRules"');
  });

  it("explains when a Flow has no selected Report rules", async () => {
    const rules = await readFile(
      new URL("FlowCatalogReportRules.tsx", import.meta.url),
      "utf8",
    );

    expect(rules).toContain("selectedReports.length === 0");
    expect(rules).toContain('t("ui.system.flowReportRulesEmpty")');
  });

  it("keeps unavailable Report rules recoverable instead of presenting them as unselected", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const rules = await readFile(
      new URL("FlowCatalogReportRules.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("isLoading={reportsQuery.isPending}");
    expect(page).toContain("isUnavailable={reportsQuery.isError}");
    expect(page).toContain("reportsQuery.refetch()");
    expect(rules).toContain('t("ui.system.flowReportRulesLoading")');
    expect(rules).toContain('t("ui.system.flowReportRulesUnavailable")');
    expect(rules).toContain('t("ui.system.flowReportRulesRetry")');
    expect(rules).toContain('t("ui.system.flowReportRulesSomeUnavailable")');
  });
});
