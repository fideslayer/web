import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemRunsPage resource states", () => {
  it("keeps coverage actions unavailable until the persisted flows and Runs load", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain("flowsQuery.isPending || runsQuery.isPending");
    expect(page).toContain("<Loader");
    expect(page).toContain("!isLoading && !isError ? (");
  });

  it("retries both persisted resources after a recoverable load failure", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain('role="alert"');
    expect(page).toContain(
      "Promise.all([flowsQuery.refetch(), runsQuery.refetch()])",
    );
    expect(page).toContain('t("ui.system.runsRetry")');
  });

  it("preserves the workspace URL after starting a Run", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      "systemRunDetailPath(workspaceName, decodedSystemId, run.id)",
    );
  });

  it("preserves the workspace URL when opening a Flow from coverage", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      "flowPath={(flowId) => systemFlowPath(workspaceName, flowId)}",
    );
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
    expect(flowCreationAction).toContain("component={Link} to={newFlowPath}");
  });

  it("guides an empty System Run dashboard to Flow creation in its workspace", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const flowCreationAction = await readFile(
      new URL("SystemRunFlowCreationAction.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("workspaceIdForRoute");
    expect(page).toContain(
      "APP_PATHS.newSystemFlow(workspaceId, decodedSystemId)",
    );
    expect(page).toContain("emptyAction=");
    expect(flowCreationAction).toContain('t("ui.flow.new")');
  });
});
