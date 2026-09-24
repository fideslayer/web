import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { setup } from "./SelectedSystemContext.browser-test-fixture";

test("systems takeover selects context during a run without remounting chat or creating a message", async () => {
  await page.viewport(1440, 1000);
  const { runtime, agent, send, selection } = setup();
  const previousFetch = globalThis.fetch;
  const dismiss = vi.fn();
  vi.stubGlobal("fetch", async (url: unknown, init: RequestInit = {}) => {
    if (String(url).includes("/dashboard-presentation/dismiss")) {
      dismiss();
      return Response.json({
        dashboardPresentation: null,
        acknowledgedPresentationId: "picker-1",
      });
    }
    if (String(url).includes("/dashboard-presentation"))
      return Response.json({ dashboardPresentation: null });
    return previousFetch(String(url), init);
  });
  await send("what systems do we have?");
  const composer = page.getByTestId("copilot-chat-textarea");
  const mounted = document.querySelector(".user-facing-agent");
  await composer.fill("show its flows");
  runtime.snapshot({
    dashboard: { version: 1, blocks: [] },
    dashboardPresentation: {
      version: 1,
      id: "picker-1",
      type: "systems-picker",
      workspaceId: "ws-1",
    },
    writeApproval: {},
  });
  await page.getByRole("button", { name: "Alpha", exact: true }).click();
  await expect.poll(() => dismiss.mock.calls.length).toBe(1);
  await expect
    .element(page.getByRole("button", { name: "Alpha", exact: true }))
    .not.toBeInTheDocument();
  expect(document.querySelector(".user-facing-agent")).toBe(mounted);
  await expect.element(composer).toHaveValue("show its flows");
  expect(runtime.requests).toHaveLength(1);
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  await page.getByTestId("copilot-send-button").click();
  await expect.poll(() => runtime.requests.length).toBe(2);
  expect(JSON.parse(selection() ?? "")).toEqual({
    workspaceId: "ws-1",
    systemId: "sys-a",
  });
  runtime.finish();
});
