import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { SystemApprovalSettingsCard } from "./SystemApprovalSettingsCard";

const { mutateAsync } = vi.hoisted(() => ({ mutateAsync: vi.fn() }));

vi.mock("../../../queries/workspaceData", () => ({
  useUpdateSystemApprovalScopeMutation: () => ({
    isPending: false,
    mutateAsync,
  }),
}));

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
  mutateAsync.mockReset();
});

test("keeps save unavailable until the approval scope changes", async () => {
  renderCard();

  await expect
    .element(page.getByRole("button", { name: "Save approval setting" }))
    .toBeDisabled();
});

test("saves the pull request scope with the System name", async () => {
  mutateAsync.mockResolvedValue({});
  renderCard();

  await userEvent.click(
    page.getByRole("radio", {
      name: "One approved run covers the whole pull request",
    }),
  );
  await userEvent.click(
    page.getByRole("button", { name: "Save approval setting" }),
  );

  await vi.waitFor(() => {
    expect(mutateAsync).toHaveBeenCalledWith({
      approvalScope: "pull_request",
      name: "Checkout website",
      systemId: "demo-system",
    });
  });
});

function renderCard() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemApprovalSettingsCard
          system={{ id: "demo-system", name: "Checkout website" }}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
