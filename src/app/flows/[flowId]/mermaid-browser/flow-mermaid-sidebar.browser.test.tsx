import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { renderFlowMermaid } from "./flow-mermaid.browser-test-fixture";

vi.mock("../../../hooks", () => ({ useAppSelector: () => true }));
vi.mock("../../../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: "workspace-target" }),
}));

test("Generate Mermaid preserves the mounted sidebar conversation and never double-submits when reopened", async () => {
  const fixture = renderFlowMermaid(undefined, true);
  await expect
    .element(page.getByRole("heading", { name: "Selected Flow" }))
    .toBeVisible();
  const threadId = fixture.agent.threadId;
  fixture.agent.addMessage({
    id: "prior-message",
    role: "user",
    content: "Earlier conversation",
  });
  await page
    .getByRole("button", { name: "Generate Mermaid", exact: true })
    .click();
  await expect.poll(() => fixture.requests.length).toBe(1);
  expect(fixture.requests[0]?.threadId).toBe(threadId);
  expect(fixture.requests[0]?.messages[0]).toMatchObject({
    id: "prior-message",
    content: "Earlier conversation",
  });
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page
    .getByRole("button", { name: "Generate Mermaid", exact: true })
    .click();
  expect(fixture.requests).toHaveLength(1);
  fixture.finish({
    type: "interrupt",
    interrupts: [
      {
        id: "save-diagram",
        reason: "write_approval",
        metadata: {
          actionRequests: [
            {
              name: "registry__update_flow",
              args: {
                path: { flow_id: "flow-target" },
                body: { mermaid_flowchart: "flowchart TD\n A --> B" },
              },
            },
          ],
        },
      },
    ],
  });
  const dialog = page.getByRole("dialog");
  await expect
    .element(dialog.getByRole("button", { name: "Approve", exact: true }))
    .toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  // Inline approval must not steal or clear the existing sidebar's native approval.
  await expect
    .element(page.getByRole("button", { name: "Approve", exact: true }))
    .toBeVisible();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await expect.poll(() => fixture.requests.length).toBe(2);
  expect(fixture.requests[1]?.threadId).toBe(threadId);
  fixture.save();
  fixture.finish();
  await expect
    // Mermaid 13 wraps the label; its first word is a separate tspan.
    .element(page.getByText("Persisted", { exact: true }))
    .toBeVisible();
});
