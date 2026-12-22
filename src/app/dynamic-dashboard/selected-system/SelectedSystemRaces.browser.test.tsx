import { act } from "react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { store } from "../../store";
import { selectSystem } from "../../../features/system-navigation/system-navigation-slice";
import {
  setup,
  setWorkspace,
  invalidateSystems,
} from "./SelectedSystemContext.browser-test-fixture";

const alpha = { id: "sys-a", name: "Alpha", workspace_id: "ws-1" };

// These exercise real Query/Redux/CopilotKit/HttpAgent boundaries with fixture HTTP.
// They do not claim to prove server-side authorization against a live Registry.
test.each(["forbidden", "deleted"])(
  "refetch %s removes a previously valid selection from the next request",
  async (outcome) => {
    await page.viewport(1440, 1000);
    let loaded = false;
    const { agent, runtime, send, block, selection } = setup(async () => {
      if (!loaded) return Response.json([alpha]);
      return outcome === "forbidden"
        ? new Response("Forbidden", { status: 403 })
        : Response.json([]);
    });
    await send("mount");
    block();
    await page
      .getByRole("combobox", { name: "Systems in this workspace", exact: true })
      .selectOptions("sys-a");
    runtime.finish();
    await expect.poll(() => agent.isRunning).toBe(false);
    await send("selected");
    expect(JSON.parse(selection() ?? "")).toEqual({
      workspaceId: "ws-1",
      systemId: "sys-a",
    });
    runtime.finish();
    await expect.poll(() => agent.isRunning).toBe(false);
    loaded = true;
    await invalidateSystems();
    await expect
      .poll(() => store.getState().systemNavigation.selectedSystemId)
      .toBeNull();
    await expect
      .element(
        page.getByRole("combobox", {
          name: "Systems in this workspace",
          exact: true,
        }),
      )
      .not.toBeInTheDocument();
    await send("after refetch");
    expect(selection()).toBe("null");
    runtime.finish();
  },
);

test("late responses during rapid workspace switches never restore another workspace context", async () => {
  await page.viewport(1440, 1000);
  let resolveOther: (response: Response) => void = () => {};
  let requestedOther = false;
  const { agent, runtime, send, block, selection } = setup(
    async (workspace) => {
      if (workspace === "ws-1") return Response.json([alpha]);
      requestedOther = true;
      return new Promise<Response>((resolve) => {
        resolveOther = resolve;
      });
    },
  );
  await send("mount");
  block();
  await page
    .getByRole("combobox", { name: "Systems in this workspace", exact: true })
    .selectOptions("sys-a");
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  act(() => setWorkspace("ws-2"));
  await vi.waitFor(() => expect(requestedOther).toBe(true));
  await send("while loading other workspace");
  expect(selection()).toBe("null");
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  act(() => setWorkspace("ws-1"));
  await page
    .getByRole("combobox", { name: "Systems in this workspace", exact: true })
    .selectOptions("sys-a");
  resolveOther(
    Response.json([{ id: "sys-c", name: "Gamma", workspace_id: "ws-2" }]),
  );
  await send("back in first workspace");
  expect(JSON.parse(selection() ?? "")).toEqual({
    workspaceId: "ws-1",
    systemId: "sys-a",
  });
  runtime.finish();
});

test("an out-of-workspace API record cannot be displayed or submitted as selected context", async () => {
  await page.viewport(1440, 1000);
  const { agent, runtime, send, block, selection } = setup(async () =>
    Response.json([
      alpha,
      { id: "foreign", name: "Foreign secret", workspace_id: "ws-2" },
    ]),
  );
  await send("mount");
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
    .element(page.getByText("Foreign secret"))
    .not.toBeInTheDocument();
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  act(() => store.dispatch(selectSystem("foreign")));
  await expect
    .poll(() => store.getState().systemNavigation.selectedSystemId)
    .toBeNull();
  await send("after forged selection");
  expect(selection()).toBe("null");
  runtime.finish();
});
