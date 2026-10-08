import { Button, MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider, useTranslation } from "../../../../i18n";
import { SystemAccessRemoveMemberConfirmation } from "./SystemAccessRemoveMemberConfirmation";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

function renderConfirmation(onConfirm: (userId: string) => Promise<void>) {
  function Fixture() {
    const { t } = useTranslation();
    const [userId, setUserId] = useState<string | null>(null);
    return (
      <>
        <Button onClick={() => setUserId("auth0|long-member@example.com")}>
          {t("ui.system.accessRemove")}
        </Button>
        <SystemAccessRemoveMemberConfirmation
          isPending={false}
          onCancel={() => setUserId(null)}
          onConfirm={onConfirm}
          userId={userId}
        />
      </>
    );
  }

  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <Fixture />
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("cancels member removal without invoking the mutation and returns focus", async () => {
  const confirm = vi.fn(async (_userId: string) => undefined);
  renderConfirmation(confirm);

  const trigger = page.getByRole("button", { name: "Remove access" });
  await userEvent.click(trigger);
  await page
    .getByRole("dialog", { name: "Remove teammate access?" })
    .getByRole("button", { name: "Cancel" })
    .click();

  expect(confirm).not.toHaveBeenCalled();
  await expect.element(trigger).toHaveFocus();
});

test("prevents cancellation while the member removal is pending", async () => {
  let finish: (() => void) | undefined;
  const confirm = vi.fn(
    (_userId: string) =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  renderConfirmation(confirm);

  await page.getByRole("button", { name: "Remove access" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove teammate access?" });
  await dialog.getByRole("button", { name: "Remove access" }).click();

  await expect
    .element(dialog.getByRole("button", { name: "Cancel" }))
    .toBeDisabled();
  await expect
    .element(dialog.getByRole("button", { name: "Remove access" }))
    .toBeDisabled();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).toBeVisible();
  expect(confirm).toHaveBeenCalledOnce();
  if (!finish) throw new Error("Removal request did not start");
  finish();

  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

test("keeps member context after failure and permits a successful retry", async () => {
  const confirm = vi
    .fn<(userId: string) => Promise<void>>()
    .mockRejectedValueOnce(new Error("Access service is unavailable"))
    .mockResolvedValueOnce(undefined);
  renderConfirmation(confirm);

  await page.getByRole("button", { name: "Remove access" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove teammate access?" });
  const remove = dialog.getByRole("button", { name: "Remove access" });
  await remove.click();

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Access service is unavailable");
  await expect
    .element(dialog)
    .toHaveTextContent("auth0|long-member@example.com");
  await remove.click();

  await vi.waitFor(() => expect(confirm).toHaveBeenCalledTimes(2));
  expect(confirm).toHaveBeenLastCalledWith("auth0|long-member@example.com");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});
