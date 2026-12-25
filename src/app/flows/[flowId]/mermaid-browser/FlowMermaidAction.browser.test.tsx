import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { renderFlowMermaid } from "./flow-mermaid.browser-test-fixture";

const runtime = vi.hoisted(() => ({ available: true }));
vi.mock("../../../hooks", () => ({ useAppSelector: () => runtime.available }));
vi.mock("../../../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: "workspace-target" }),
}));

for (const source of [
  undefined,
  'flowchart TD\n A["Existing diagram"] --> B["Before"]',
]) {
  test(`visible Generate Mermaid submits exact-target request and refreshes ${source ? "existing" : "empty"} diagram`, async () => {
    runtime.available = true;
    const fixture = renderFlowMermaid(source);
    const threadId = fixture.agent.threadId;
    await expect
      .element(page.getByRole("heading", { name: "Selected Flow" }))
      .toBeVisible();
    const name = page.getByRole("textbox", { name: "Name", exact: true });
    await name.fill("Unsaved draft name");
    await page
      .getByRole("button", { name: "Generate Mermaid", exact: true })
      .click();
    await expect.poll(() => fixture.requests.length).toBe(1);
    expect(fixture.requests[0]?.threadId).toBe(threadId);
    expect(fixture.requests[0]?.messages.at(-1)).toMatchObject({
      role: "user",
      content: expect.stringContaining(
        'ID "flow-target" in workspace "workspace-target"',
      ),
    });
    expect(fixture.requests[0]?.messages.at(-1)).toMatchObject({
      content: expect.stringContaining("Update only mermaid_flowchart"),
    });
    await expect
      .element(page.getByText("Generating Mermaid…", { exact: true }))
      .toHaveTextContent("Generating Mermaid");
    fixture.save();
    fixture.finish();
    await expect.poll(() => fixture.getFlow.mock.calls.length).toBe(2);
    expect(
      fixture.getFlow.mock.calls.every(([id]) => id === "flow-target"),
    ).toBe(true);
    expect(fixture.client.getQueryState(["flows"])?.isInvalidated).toBe(true);
    expect(
      fixture.client.getQueryState(["flows", "other-flow"])?.isInvalidated,
    ).toBe(false);
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await expect
      // Mermaid 13 wraps the label; its first word is a separate tspan.
      .element(page.getByText("Persisted", { exact: true }))
      .toBeVisible();
    await expect.element(name).toHaveValue("Unsaved draft name");
    expect(fixture.client.getQueryData(["flows", "flow-target"])).toMatchObject(
      { name: "Selected Flow", instructions: "Check the heading." },
    );
  });
}

test("ordinary agent completion refreshes an already-open detail without Generate Mermaid", async () => {
  runtime.available = true;
  const fixture = renderFlowMermaid();
  await expect
    .element(page.getByRole("heading", { name: "Selected Flow" }))
    .toBeVisible();
  const running = fixture.agent.runAgent();
  await expect.poll(() => fixture.requests.length).toBe(1);
  fixture.save();
  fixture.finish();
  await running;
  await expect
    // Mermaid 13 wraps the label; its first word is a separate tspan.
    .element(page.getByText("Persisted", { exact: true }))
    .toBeVisible();
});

test("transport errors are visible and do not claim generation succeeded", async () => {
  runtime.available = true;
  const fixture = renderFlowMermaid();
  await page
    .getByRole("button", { name: "Generate Mermaid", exact: true })
    .click();
  await expect.poll(() => fixture.requests.length).toBe(1);
  fixture.fail();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("assistant connection failed");
  await expect
    .element(page.getByRole("button", { name: "Reconnect assistant" }))
    .toBeEnabled();
  expect(fixture.client.getQueryData(["flows", "flow-target"])).toMatchObject({
    mermaid_flowchart: undefined,
  });
});

test("unavailable runtime hides the Mermaid action", async () => {
  runtime.available = false;
  const fixture = renderFlowMermaid();
  await expect
    .element(page.getByRole("button", { name: "Generate Mermaid" }))
    .not.toBeInTheDocument();
  expect(fixture.container.textContent).toBe("");
  expect(fixture.requests).toHaveLength(0);
});
