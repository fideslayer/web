import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { approval, renderApproval } from "./write-approval-test-fixture";

test("server snapshot exposes revoke during an unfinished Always-approved run", async () => {
  const fixture = renderApproval();
  await page
    .getByRole("button", { name: "Always approve", exact: true })
    .click();
  await vi.waitFor(() => expect(fixture.requests.at(-1)?.resume).toBeDefined());
  fixture.setTools(["create_system"]);
  fixture.snapshot();
  await page.getByRole("button", { name: "Revoke all approvals" }).click();
  expect(fixture.agent.isRunning).toBe(true);
  await vi.waitFor(() =>
    expect(
      fixture.grantRequests.some((request) => request.method === "DELETE"),
    ).toBe(true),
  );
  await expect
    .element(
      page.getByText("Always-approved commands in this conversation: None", {
        exact: true,
      }),
    )
    .toBeVisible();
  fixture.finish();
});

test("server grants only, authenticated revoke readback, and new conversation isolation", async () => {
  const fixture = renderApproval([]);
  await vi.waitFor(() =>
    expect(fixture.grantRequests.length).toBeGreaterThan(0),
  );
  fixture.setTools(["create_system"]);
  await fixture.refresh();
  await page.getByRole("button", { name: "Revoke all approvals" }).click();
  await vi.waitFor(() =>
    expect(
      fixture.grantRequests.some((request) => request.method === "DELETE"),
    ).toBe(true),
  );
  await expect
    .element(
      page.getByText("Always-approved commands in this conversation: None", {
        exact: true,
      }),
    )
    .toBeVisible();
  expect(
    fixture.grantRequests.every(
      (request) => request.authorization === "Bearer fixture-token",
    ),
  ).toBe(true);
  fixture.setTools(["create_system"]);
  await fixture.refresh();
  fixture.setTools([]);
  fixture.render("new-approval-thread");
  await expect
    .element(
      page.getByText("Always-approved commands in this conversation: None", {
        exact: true,
      }),
    )
    .toBeVisible();
  expect(fixture.container.textContent).not.toContain("create_system");
  await vi.waitFor(() =>
    expect(fixture.grantRequests.at(-1)?.url).toContain(
      "/api/copilotkit/threads/new-approval-thread/write-approvals",
    ),
  );
});

test("read-only runs show no approval card; grant failures expose retry", async () => {
  const fixture = renderApproval([]);
  await vi.waitFor(() => expect(fixture.requests.length).toBeGreaterThan(0));
  expect(fixture.container.textContent).not.toContain(
    "Review proposed changes",
  );
  fixture.failGrants(true);
  await fixture.refresh();
  await expect
    .element(page.getByRole("button", { name: "Retry", exact: true }))
    .toBeVisible();
  fixture.failGrants(false);
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect
    .element(
      page.getByText("Always-approved commands in this conversation: None", {
        exact: true,
      }),
    )
    .toBeVisible();
});
