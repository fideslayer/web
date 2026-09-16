import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { approval, renderApproval } from "./write-approval-test-fixture";

test("keyboard approval renders resource strings safely and does not optimistically grant permission", async () => {
  const fixture = renderApproval([
    {
      ...approval,
      metadata: {
        actionRequests: [
          {
            name: "update_system",
            args: {
              name: "<img src=x onerror=alert(1)>",
              systemId: "system-123",
            },
          },
        ],
      },
    },
  ]);
  const always = page.getByRole("button", {
    name: "Always approve",
    exact: true,
  });
  await expect.element(always).toBeVisible();
  expect(fixture.container.querySelector("img")).toBeNull();
  expect(fixture.container.textContent).toContain(
    "<img src=x onerror=alert(1)>",
  );
  always.element().focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(fixture.requests.at(-1)?.resume).toBeDefined());
  expect(fixture.container.textContent).toContain(
    "Always-approved commands in this conversation: None",
  );
  fixture.setTools(["update_system"]);
  fixture.finish();
  await expect
    .element(page.getByRole("button", { name: "Revoke all approvals" }))
    .toBeVisible();
});

// Real CopilotKit useInterrupt and HttpAgent serialization; only HTTP is a fixture.
test.each([
  {
    button: "Approve",
    resume: {
      status: "resolved",
      payload: { decisions: [{ type: "approve" }] },
    },
  },
  {
    button: "Always approve",
    resume: {
      status: "resolved",
      payload: { decisions: [{ type: "approve", alwaysApprove: true }] },
    },
  },
  { button: "Cancel", resume: { status: "cancelled" } },
])(
  "$button sends the native resume and locks duplicate decisions",
  async ({ button, resume }) => {
    const fixture = renderApproval();
    await page.getByRole("button", { name: button, exact: true }).click();
    await vi.waitFor(() =>
      expect(fixture.requests.at(-1)?.resume).toEqual([
        { interruptId: approval.id, ...resume },
      ]),
    );
    const resumes = fixture.requests.filter((request) => request.resume);
    expect(resumes).toHaveLength(1);
    await expect
      .element(page.getByRole("button", { name: button, exact: true }))
      .toBeDisabled();
    fixture.finish();
    await vi.waitFor(() =>
      expect(fixture.container.textContent).not.toContain(
        "Review proposed changes",
      ),
    );
  },
);

test("failed resume remains actionable after SDK clears its pending UI, and reconnect restores pending", async () => {
  const fixture = renderApproval();
  fixture.failResume();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page.getByRole("button", { name: "Restore conversation" }).click();
  await expect
    .element(page.getByRole("button", { name: "Approve", exact: true }))
    .toBeVisible();
  expect(fixture.requests.filter((request) => request.resume)).toHaveLength(1);
});
