import { vi } from "vitest";
import { setup } from "./SelectedSystemContext.browser-test-fixture";
import type { DashboardPresentation } from "./dashboard-state";

export function pickerFixture(
  loadSystems = async () =>
    Response.json(
      Array.from({ length: 10 }, (_, i) => ({
        id: `sys-${i}`,
        name: `System ${i}`,
        workspace_id: "ws-1",
      })),
    ),
) {
  const fixture = setup(loadSystems);
  const runFetch = globalThis.fetch;
  let current: DashboardPresentation = null;
  const requests: string[] = [];
  vi.stubGlobal("fetch", async (url: unknown, init: RequestInit = {}) => {
    const path = String(url);
    if (!path.includes("/dashboard-presentation"))
      return runFetch(String(url), init);
    requests.push(path);
    if (path.endsWith("/dismiss")) {
      const { presentationId } = JSON.parse(String(init.body));
      if (current?.id === presentationId) current = null;
      return Response.json({
        dashboardPresentation: current,
        acknowledgedPresentationId: presentationId,
      });
    }
    if (path.endsWith("/show"))
      current = {
        version: 1,
        id: "changed-picker",
        type: "systems-picker",
        workspaceId: "ws-1",
      };
    return Response.json({ dashboardPresentation: current });
  });
  const open = (id = "picker-1", workspaceId = "ws-1") => {
    current = { version: 1, id, type: "systems-picker", workspaceId };
    fixture.runtime.snapshot({
      dashboard: {
        version: 1,
        blocks: [{ id: "clock", type: "clock", home: "11" }],
      },
      dashboardPresentation: current,
      writeApproval: {},
    });
  };
  return { ...fixture, open, requests };
}
