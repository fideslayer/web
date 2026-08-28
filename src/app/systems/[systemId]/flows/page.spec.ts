import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("System Flow catalog first-run guidance", () => {
  it("uses one Workspace-scoped creation path in the header and empty state", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("const newFlowPath = workspaceId");
    expect(page).toContain("APP_PATHS.newSystemFlow(workspaceId, systemId)");
    expect(page.match(/to=\{newFlowPath\}/g)).toHaveLength(2);
  });

  it("keeps the empty state actionable without guessing an unavailable Workspace", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain('t("ui.system.flowsEmptyTitle")');
    expect(page).toContain('t("ui.system.flowsWorkspaceRequired")');
  });
});
