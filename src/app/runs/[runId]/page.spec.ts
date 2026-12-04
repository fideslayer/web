import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("RunDetailPage Flow navigation", () => {
  it("keeps the run's source Flow reachable in the current System and Workspace scope", async () => {
    const [page, flowLink] = await Promise.all([
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
      readFile(new URL("./RunFlowLink.tsx", import.meta.url), "utf8"),
    ]);

    expect(page).toContain('<Stack gap="xs">');
    expect(page).toContain("<RunFlowLink");
    expect(page).toContain("flow={flow}");
    expect(page).toContain("workspaceId={workspaceId}");
    expect(page).toContain("workspaceName={workspaceName}");
    expect(flowLink).toContain(
      "systemFlowPath(workspaceName, flow.id, workspaceId, flow.system_id)",
    );
    expect(flowLink).toContain('t("ui.runs.viewFlow", { name: flow.name })');
    expect(flowLink).toContain("if (!flow) return null");
  });
});
