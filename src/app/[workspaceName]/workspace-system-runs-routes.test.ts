import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("workspace-name System Run routes", () => {
  it("serves the complete System Run journey from named Workspace URLs", async () => {
    const router = await readFile(
      new URL("router.tsx", import.meta.url),
      "utf8",
    );

    expect(router).toContain('path: "systems/:systemId/runs"');
    expect(router).toContain('path: "systems/:systemId/runs/history"');
    expect(router).toContain('path: "systems/:systemId/runs/new"');
    expect(router).toContain('path: "systems/:systemId/runs/:runId"');
    expect(router).toContain("<SystemRunsPage />");
    expect(router).toContain("<SystemRunHistoryPage />");
    expect(router).toContain("<NewRunPage />");
    expect(router).toContain("<RunDetailPage />");
  });
});
