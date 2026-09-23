import { act } from "react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { store } from "../store";
import {
  setup,
  setWorkspace,
} from "./SelectedSystemContext.browser-test-fixture";

test.each([1440, 390])(
  "at %i px selection reaches each next request, survives removal and never leaks",
  async (width) => {
    await page.viewport(width, 1000);
    const { agent, runtime, selection, currentWorkspace, send, block } =
      setup();
    await expect
      .element(page.getByTestId("copilot-chat-textarea"))
      .toBeVisible();
    const mounted = document.querySelector(".user-facing-agent");
    await send("hello");
    block();
    await expect
      .element(
        page.getByRole("combobox", {
          name: "Systems in this workspace",
          exact: true,
        }),
      )
      .toBeVisible();
    await expect
      .element(page.getByText("Context", { exact: true }))
      .toBeVisible();
    await expect.element(page.getByText("ws-1", { exact: true })).toBeVisible();
    const panel = document.querySelector(".workspace-systems-panel");
    expect(panel).not.toBeNull();
    if (panel) expect(getComputedStyle(panel).overflowY).toBe("auto");
    // Nothing selected: the registered context is null, which the runtime ignores.
    expect(selection()).toBe("null");
    // Distinct hint, sent as a plain (non-JSON) string, present regardless
    // of whether a system is selected.
    expect(currentWorkspace()).toBe("ws-1");
    runtime.finish();
    await expect.poll(() => agent.isRunning).toBe(false);

    await page
      .getByRole("combobox", { name: "Systems in this workspace", exact: true })
      .selectOptions("sys-a");
    await expect
      .element(
        page.getByRole("combobox", {
          name: "Systems in this workspace",
          exact: true,
        }),
      )
      .toHaveValue("sys-a");
    await send("first");
    expect(JSON.parse(selection() ?? "")).toEqual({
      workspaceId: "ws-1",
      systemId: "sys-a",
    });
    await page
      .getByRole("combobox", { name: "Systems in this workspace", exact: true })
      .selectOptions("sys-b");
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
    expect(currentWorkspace()).toBe("ws-2");
    runtime.finish();
  },
);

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
