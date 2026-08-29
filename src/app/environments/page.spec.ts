import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("EnvironmentsPage route Workspace flow handoff", () => {
  it("creates a Flow in the Workspace encoded by a scoped System URL", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      'const { systemId: encodedSystemId = "", workspaceName } = useParams()',
    );
    expect(page).toContain("workspaceIdForRoute({");
    expect(page).toContain("workspaceName,");
    expect(page).toContain("APP_PATHS.newSystemFlow(workspaceId, systemId)");
  });

  it("withholds Flow creation when a scoped Workspace can no longer be resolved", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toMatch(/workspaceId\s*\?\s*APP_PATHS\.newSystemFlow/);
    expect(page).toContain(": undefined");
  });

  it("waits for the persisted System before rendering environment controls", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemQuery.isPending");
    expect(page).toContain("<Loader");
    expect(page).toContain("!systemQuery.isPending && !systemQuery.isError");
  });

  it("offers an accessible retry when the persisted System cannot be loaded", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("<Alert");
    expect(page).toContain('role="alert"');
    expect(page).toContain("systemQuery.refetch()");
    expect(page).toContain('t("ui.system.retry")');
  });
});
