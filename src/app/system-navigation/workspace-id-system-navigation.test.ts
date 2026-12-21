import { readFile, stat } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("UUID Workspace System dashboard navigation", () => {
  it("keeps every dashboard action within the UUID Workspace", async () => {
    const page = await readFile(
      new URL("../systems/[systemId]/page.tsx", import.meta.url),
      "utf8",
    );
    const paths = await readFile(
      new URL(
        "../systems/[systemId]/system-dashboard-paths.ts",
        import.meta.url,
      ),
      "utf8",
    );

    expect(page).toContain("systemDashboardPaths");
    expect(paths).toContain("workspaceIdSystemPath");
    expect(paths).toContain("workspaceSystemFlowPath(workspaceId");
    await expect(
      stat(
        new URL(
          "../../../app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
          import.meta.url,
        ),
      ),
    ).resolves.toBeDefined();
  });
});
