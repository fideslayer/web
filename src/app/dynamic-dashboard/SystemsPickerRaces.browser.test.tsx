import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { pickerFixture } from "./SystemsPicker.browser-test-fixture";
import { setWorkspace } from "./SelectedSystemContext.browser-test-fixture";

test("failed old dismissal cannot replace a newer picker", async () => {
  const { send, open, runtime } = pickerFixture();
  await send("show systems");
  open("old-picker");
  await expect
    .element(page.getByRole("button", { name: "System 0", exact: true }))
    .toBeVisible();
  const originalFetch = globalThis.fetch;
  let rejectDismiss: (reason: Error) => void = () => {
    throw new Error("Dismiss not started");
  };
  const pending = new Promise<Response>((_resolve, reject) => {
    rejectDismiss = reject;
  });
  vi.stubGlobal("fetch", (url: unknown, init?: RequestInit) =>
    String(url).endsWith("/dismiss")
      ? pending
      : originalFetch(String(url), init),
  );
  await page.getByRole("button", { name: "System 0", exact: true }).click();
  open("new-picker");
  await expect
    .element(page.getByRole("button", { name: "System 1", exact: true }))
    .toBeVisible();
  rejectDismiss(new Error("Offline"));
  await expect
    .element(page.getByRole("button", { name: "System 1", exact: true }))
    .toBeVisible();
  expect(runtime.requests).toHaveLength(1);
  runtime.finish();
});

test("workspace change hides the previous workspace picker without starting another run", async () => {
  const { send, open, runtime } = pickerFixture();
  await send("show systems");
  open();
  await expect
    .element(page.getByRole("button", { name: "System 0", exact: true }))
    .toBeVisible();
  setWorkspace("ws-2");
  await expect
    .element(page.getByRole("button", { name: "System 0", exact: true }))
    .not.toBeInTheDocument();
  expect(runtime.requests).toHaveLength(1);
  runtime.finish();
});
