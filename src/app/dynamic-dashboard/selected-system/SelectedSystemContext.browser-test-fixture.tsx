import { afterEach, expect, vi } from "vitest";
import { page } from "vitest/browser";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import {
  createRuntimeFixture,
  renderAgent,
} from "../../../components/UserFacingAgent/new-thread.browser-test-fixture";
import { store } from "../../store";
import { systemSelectionCleared } from "../../../features/system-navigation/system-navigation-slice";

type Body = { context?: { description: string; value: string }[] };
const systems: Record<string, { id: string; name: string }[]> = {
  "ws-1": [
    { id: "sys-a", name: "Alpha" },
    { id: "sys-b", name: "Beta" },
  ],
  "ws-2": [{ id: "sys-c", name: "Gamma" }],
};
export let setWorkspace = (_id: string) => {};
export let invalidateSystems = async () => {};
function Probe() {
  setWorkspace = useWorkspaceContext().setSelectedWorkspaceId;
  const client = useQueryClient();
  invalidateSystems = () => client.invalidateQueries({ queryKey: ["systems"] });
  return null;
}
afterEach(() => {
  store.dispatch(systemSelectionCleared());
});

// Real hook -> CopilotKit core -> HttpAgent request; only the network is a fixture.
export function setup(
  loadSystems = async (workspace: string) =>
    Response.json(systems[workspace] ?? []),
) {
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
        return loadSystems(workspace ?? "");
      }
      if (typeof init.body === "string")
        bodies.push(
          z
            .object({
              context: z
                .array(z.object({ description: z.string(), value: z.string() }))
                .optional(),
            })
            .parse(JSON.parse(init.body)),
        );
      return runFetch(target, init);
    }),
  );
  const agent = renderAgent("dynamic-dashboard", <Probe />);
  const selection = () =>
    bodies
      .at(-1)
      ?.context?.find(
        ({ description }) => description === "fideslayer.selected_system",
      )?.value;
  const currentWorkspace = () =>
    bodies
      .at(-1)
      ?.context?.find(
        ({ description }) => description === "fideslayer.current_workspace",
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
  return { agent, runtime, selection, currentWorkspace, send, block };
}
