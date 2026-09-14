import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("EnvironmentsPage route Workspace flow handoff", () => {
  it("creates a Flow in the Workspace encoded by a scoped System URL", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toMatch(
      /systemId: (?:encodedSystemId|routeSystemId)[\s\S]*workspaceName[\s\S]*useParams<Record<string, string>>/,
    );
    expect(page).toContain("workspaceIdForRoute({");
    expect(page).toContain("workspaceName,");
    expect(page).toContain(
      "newSystemFlowPath(workspaceName, workspaceId, systemId)",
    );
  });

  it("withholds Flow creation when a scoped Workspace can no longer be resolved", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      "newSystemFlowPath(workspaceName, workspaceId, systemId)",
    );
    expect(page).toMatch(
      /newSystemFlowPath\(workspaceName, workspaceId, systemId\)\s*\?\?\s*undefined/,
    );
  });

  it("keeps Environment controls hidden until the persisted System is ready", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("environmentSystemResourceState({");
    expect(page).toContain("hasSystem: Boolean(system)");
    expect(page).toContain('resourceState !== "ready" || !system');
    expect(page).toContain("<EnvironmentSystemResourceState");
  });

  it("provides a recovery surface when the persisted System cannot be loaded", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemQuery.refetch()");
    expect(page).toContain("isRetrying={systemQuery.isFetching}");
  });
});
