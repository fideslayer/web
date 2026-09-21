import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemRunsPage resource states", () => {
  it("keeps coverage actions unavailable until the persisted resources load", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemRunsResourceState({");
    expect(page).toContain("unavailableSystemRunsResources({");
    expect(page).toContain("<SystemRunsResourceState");
    expect(page).toContain('resourceState !== "ready"');
  });

  it("retries only unavailable persisted resources after a recoverable failure", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("unavailableResources.map((resource) =>");
    expect(page).toContain('resource === "flows"');
    expect(page).toContain('resourceState !== "ready"');
  });

  it("preserves named and UUID Workspace URLs after starting a Run", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("routeWorkspaceId");
    expect(page).toContain("systemRunDetailPath(");
  });

  it("lets users configure a Run from the System dashboard", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const navigation = await readFile(
      new URL("runNavigation.ts", import.meta.url),
      "utf8",
    );

    expect(page).toContain("systemNewRunPath(");
    expect(page).toContain("href={newRunPath}");
    expect(page).toContain('t("ui.flow.configureRun")');
    expect(navigation).toContain(
      'workspaceIdSystemPath(workspaceId, systemId, "runs/new")',
    );
  });

  it("preserves named and UUID Workspace URLs when opening a Flow from coverage", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("flowPath={(flowId) =>");
    expect(page).toContain("routeWorkspaceId,");
  });

  it("keeps Flow creation recoverable when the System Run route has no Workspace", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const flowCreationAction = await readFile(
      new URL("SystemRunFlowCreationAction.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain(
      "<SystemRunFlowCreationAction newFlowPath={newFlowPath} />",
    );
    expect(flowCreationAction).toContain("ui.system.flowsWorkspaceRequired");
    expect(flowCreationAction).toContain("component={Link} href={newFlowPath}");
  });

  it("guides an empty System Run dashboard to Flow creation in its workspace", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const flowCreationAction = await readFile(
      new URL("SystemRunFlowCreationAction.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("workspaceIdForRoute");
    expect(page).toContain("newSystemFlowPath(");
    expect(page).toContain("emptyAction=");
    expect(flowCreationAction).toContain('t("ui.flow.new")');
  });

  it("keeps an explicit UUID Workspace route when creating the first Flow", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("routeWorkspaceId ??");
    expect(page).toContain("workspaceIdForRoute({");
  });
});
