import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { useWorkspaceContext } from "../../auth/workspace-context";
import {
  createRuntimeFixture,
  renderAgent,
} from "../../components/UserFacingAgent/new-thread-test-fixture";
import { store } from "../store";
import { systemSelectionCleared } from "../../features/system-navigation/system-navigation-slice";

type Body = { context?: { description: string; value: string }[] };
const systems: Record<string, { id: string; name: string }[]> = {
  "ws-1": [
    { id: "sys-a", name: "Alpha" },
    { id: "sys-b", name: "Beta" },
  ],
  "ws-2": [{ id: "sys-c", name: "Gamma" }],
};
let setWorkspace = (_id: string) => {};
function Probe() {
  setWorkspace = useWorkspaceContext().setSelectedWorkspaceId;
  return null;
}
afterEach(() => {
  store.dispatch(systemSelectionCleared());
});

// Real hook -> CopilotKit core -> HttpAgent request; only the network is a fixture.
function setup() {
  const runtime = createRuntimeFixture();
  const runFetch = globalThis.fetch;
  const bodies: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: unknown, init: RequestInit) => {
      const target = String(url);
      if (target.includes("/systems?")) {
        const workspace = new URL(target, "http://x").searchParams.get(
          "workspace_id",
        );
        return Response.json(systems[workspace ?? ""] ?? []);
      }
      if (typeof init.body === "string")
        bodies.push(JSON.parse(init.body) as Body);
      return runFetch(url as string, init);
    }),
  );
  const agent = renderAgent("dynamic-dashboard", <Probe />);
  const selection = () =>
    bodies
      .at(-1)
      ?.context?.find(
        ({ description }) => description === "fideslayer.selected_system",
      )?.value;
  const send = async (text: string) => {
    const before = runtime.requests.length;
    await page.getByTestId("copilot-chat-textarea").fill(text);
    await page.getByTestId("copilot-send-button").click();
    await vi.waitFor(() => {
      expect(runtime.requests).toHaveLength(before + 1);
    });
  };
  const block = (
    blocks: object[] = [{ id: "ws-1", type: "workspace-systems", home: "11" }],
  ) =>
    runtime.snapshot({ dashboard: { version: 1, blocks }, writeApproval: {} });
  return { agent, runtime, selection, send, block };
}

test("selection reaches each next AG-UI request, survives block removal, and never leaks across workspaces", async () => {
  await page.viewport(1440, 1000);
  const { agent, runtime, selection, send, block } = setup();
  await expect.element(page.getByTestId("copilot-chat-textarea")).toBeVisible();
  const mounted = document.querySelector(".user-facing-agent");
  await send("hello");
  block();
  await expect
    .element(page.getByRole("button", { name: /Alpha/ }))
    .toBeVisible();
  // Nothing selected: the registered context is null, which the runtime ignores.
  expect(selection()).toBe("null");
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);

  await page.getByRole("button", { name: /Alpha/ }).click();
  await expect
    .element(page.getByRole("button", { name: /Alpha/ }))
    .toHaveAttribute("aria-pressed", "true");
  await send("first");
  expect(JSON.parse(selection() ?? "")).toEqual({
    workspaceId: "ws-1",
    systemId: "sys-a",
  });
  await page.getByRole("button", { name: /Beta/ }).click();
  const draft = "draft kept across context changes";
  const composer = page.getByTestId("copilot-chat-textarea");
  await composer.fill(draft);
  block([]); // Removing the plugin keeps the selection registered outside it.
  await expect
    .poll(() => document.querySelectorAll(".spg-plugin").length)
    .toBe(0);
  await expect.element(composer).toHaveValue(draft);
  expect(document.querySelector(".user-facing-agent")).toBe(mounted);
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  await page.getByTestId("copilot-send-button").click();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(3);
  });
  expect(JSON.parse(selection() ?? "")).toEqual({
    workspaceId: "ws-1",
    systemId: "sys-b",
  });
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);

  // Workspace switch clears the previous ID immediately; ws-2 has no sys-b.
  act(() => {
    setWorkspace("ws-2");
  });
  await expect
    .poll(() => store.getState().systemNavigation.selectedSystemId)
    .toBeNull();
  await send("other workspace");
  expect(selection()).toBe("null");
  runtime.finish();
});

test("unknown, deleted or inaccessible IDs are cleared and never sent", async () => {
  await page.viewport(1440, 1000);
  const { runtime, selection, send } = setup();
  await expect.element(page.getByTestId("copilot-chat-textarea")).toBeVisible();
  const { selectSystem } =
    await import("../../features/system-navigation/system-navigation-slice");
  act(() => {
    store.dispatch(selectSystem("deleted-or-forged"));
  });
  await expect
    .poll(() => store.getState().systemNavigation.selectedSystemId)
    .toBeNull();
  await send("hi");
  expect(selection()).toBe("null");
  runtime.finish();
});
