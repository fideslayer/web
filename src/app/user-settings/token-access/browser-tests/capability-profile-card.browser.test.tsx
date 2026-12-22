import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { CapabilityProfileCard } from "../capability-profile-card";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("reviews the exact capabilities before confirming a token access request", async () => {
  renderCapabilityProfileCard();

  await page.getByRole("checkbox", { name: "Write access" }).click();
  await page.getByRole("button", { name: "Review changes" }).click();

  const dialog = page.getByRole("alertdialog", {
    name: "Confirm token access request",
  });
  await expect
    .element(dialog)
    .toHaveTextContent("Capabilities in this request");
  await expect.element(dialog).toHaveTextContent("Read access");
  await expect.element(dialog).toHaveTextContent("Write access");
});

test("makes an empty token access request explicit before confirmation", async () => {
  renderCapabilityProfileCard({ requested_capabilities: [] });

  await page.getByRole("button", { name: "Review changes" }).click();

  await expect.element(page.getByRole("alertdialog")).toHaveTextContent("None");
});

test("keeps confirmation keyboard-focused and returns focus after cancellation", async () => {
  renderCapabilityProfileCard();

  const review = page.getByRole("button", { name: "Review changes" });
  await review.click();

  const dialog = page.getByRole("alertdialog");
  await expect.element(dialog).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(review).toHaveFocus();
});

test("keeps a failed request in its confirmation context for retry", async () => {
  renderCapabilityProfileCard({}, async () => {
    throw new Error("Request failed");
  });

  await page.getByRole("button", { name: "Review changes" }).click();
  await page.getByRole("button", { name: "Confirm request" }).click();

  await expect.element(page.getByRole("alertdialog")).toBeVisible();
});

function renderCapabilityProfileCard(
  profile: Partial<Parameters<typeof CapabilityProfileCard>[0]["profile"]> = {},
  onSave: Parameters<typeof CapabilityProfileCard>[0]["onSave"] = async () =>
    undefined,
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <CapabilityProfileCard
          error={null}
          isPending={false}
          isSuccess={false}
          onSave={onSave}
          profile={{
            can_request_write: true,
            effective_capabilities: ["read"],
            requested_capabilities: ["read"],
            updated_at: null,
            ...profile,
          }}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
