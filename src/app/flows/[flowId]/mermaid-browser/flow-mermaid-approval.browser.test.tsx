import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { renderFlowMermaid } from "./flow-mermaid.browser-test-fixture";

const runtime = vi.hoisted(() => ({ available: true }));
vi.mock("../../../hooks", () => ({ useAppSelector: () => runtime.available }));
vi.mock("../../../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: "workspace-target" }),
}));

test.each(["Approve", "Cancel"])(
  "generation preserves native %s and refreshes after resume",
  async (decision) => {
    runtime.available = true;
    const fixture = renderFlowMermaid();
    await page
      .getByRole("button", { name: "Generate Mermaid", exact: true })
      .click();
    await expect.poll(() => fixture.requests.length).toBe(1);
    fixture.finish({
      type: "interrupt",
      interrupts: [
        {
          id: "flow-approval",
          reason: "write_approval",
          metadata: {
            actionRequests: [
              {
                name: "registry__update_flow",
                args: {
                  path: { flow_id: "flow-target" },
                  workspace_id: "workspace-target",
                  body: { mermaid_flowchart: "flowchart TD\n A --> B" },
                },
                description: "Save only the selected Flow diagram",
              },
            ],
          },
        },
      ],
    });
    await expect
      .element(page.getByRole("button", { name: "Approve", exact: true }))
      .toBeVisible();
    expect(fixture.requests).toHaveLength(1);
    await page.getByRole("button", { name: decision, exact: true }).click();
    await expect.poll(() => fixture.requests.length).toBe(2);
    expect(fixture.requests[1]?.resume).toEqual([
      expect.objectContaining({
        interruptId: "flow-approval",
        status: decision === "Approve" ? "resolved" : "cancelled",
      }),
    ]);
    if (decision === "Approve") fixture.save();
    fixture.finish();
    await expect
      .poll(() => fixture.client.getQueryData(["flows", "flow-target"]))
      .toMatchObject({
        mermaid_flowchart:
          decision === "Approve"
            ? expect.stringContaining("Persisted heading")
            : undefined,
      });
  },
);
