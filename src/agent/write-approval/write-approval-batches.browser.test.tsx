import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { approval, renderApproval } from "./write-approval-test-fixture";

test("mixed restored batch can be cancelled without approving any action", async () => {
  const fixture = renderApproval([
    {
      ...approval,
      metadata: {
        actionRequests: [
          ...approval.metadata.actionRequests,
          { name: "delete_run", args: { runId: "run-123" } },
        ],
      },
    },
  ]);
  await page
    .getByRole("button", { name: "Approve", exact: true })
    .nth(0)
    .click();
  await page
    .getByRole("button", { name: "Cancel", exact: true })
    .nth(1)
    .click();
  expect(fixture.requests.some((request) => request.resume)).toBe(false);
  await page
    .getByRole("button", { name: "Cancel whole batch", exact: true })
    .click();
  await vi.waitFor(() =>
    expect(fixture.requests.at(-1)?.resume).toEqual([
      { interruptId: approval.id, status: "cancelled" },
    ]),
  );
  fixture.finish();
});

test("mixed restored batch stays pending until explicit compatible approval, retaining native order", async () => {
  const fixture = renderApproval([
    {
      ...approval,
      metadata: {
        actionRequests: [
          ...approval.metadata.actionRequests,
          { name: "delete_run", args: { runId: "run-123" } },
        ],
      },
    },
  ]);
  await page
    .getByRole("button", { name: "Cancel", exact: true })
    .nth(1)
    .click();
  expect(fixture.requests.some((request) => request.resume)).toBe(false);
  await page
    .getByRole("button", { name: "Always approve", exact: true })
    .nth(0)
    .click();
  expect(fixture.requests.some((request) => request.resume)).toBe(false);
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Nothing has been submitted");
  await page
    .getByRole("button", { name: "Approve all actions", exact: true })
    .click();
  await vi.waitFor(() =>
    expect(fixture.requests.at(-1)?.resume).toEqual([
      {
        interruptId: approval.id,
        status: "resolved",
        payload: {
          decisions: [
            { type: "approve", alwaysApprove: true },
            { type: "approve" },
          ],
        },
      },
    ]),
  );
  fixture.finish();
});

test("multiple interrupts wait until each is decided", async () => {
  const fixture = renderApproval([approval, { ...approval, id: "approval-2" }]);
  await page
    .getByRole("button", { name: "Approve", exact: true })
    .nth(0)
    .click();
  expect(fixture.requests.some((request) => request.resume)).toBe(false);
  await page
    .getByRole("button", { name: "Cancel", exact: true })
    .nth(1)
    .click();
  await vi.waitFor(() =>
    expect(fixture.requests.at(-1)?.resume).toEqual([
      {
        interruptId: approval.id,
        status: "resolved",
        payload: { decisions: [{ type: "approve" }] },
      },
      { interruptId: "approval-2", status: "cancelled" },
    ]),
  );
  fixture.finish();
});
