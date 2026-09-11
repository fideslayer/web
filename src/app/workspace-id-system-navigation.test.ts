import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("UUID Workspace System dashboard navigation", () => {
  it("keeps every dashboard action within the UUID Workspace", async () => {
    const page = await readFile(
      new URL("./systems/[systemId]/page.tsx", import.meta.url),
      "utf8",
    );
    const paths = await readFile(
      new URL(
        "./systems/[systemId]/system-dashboard-paths.ts",
        import.meta.url,
      ),
      "utf8",
    );
    const workspaceRouter = await readFile(
      new URL("./workspaces/[workspaceId]/router.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("systemDashboardPaths");
    expect(paths).toContain("workspaceIdSystemPath");
    expect(paths).toContain("workspaceSystemFlowPath(workspaceId");
    expect(workspaceRouter).toContain("./systems/[systemId]/router");
  });
});
