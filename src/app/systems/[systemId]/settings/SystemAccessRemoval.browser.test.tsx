import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { api } from "../../../../api";
import { I18nProvider } from "../../../../i18n";
import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";

vi.mock("../../../../api", () => ({
  api: {
    listSystemMembers: vi.fn(),
    removeSystemMember: vi.fn(),
  },
}));

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  client?.clear();
  vi.resetAllMocks();
});

test("System settings confirms the selected member before the existing API mutation", async () => {
  const member = {
    system_id: "system-alpha",
    user_id: "auth0|teammate",
    role: "viewer" as const,
  };
  vi.mocked(api.listSystemMembers).mockResolvedValue([member]);
  vi.mocked(api.removeSystemMember)
    .mockRejectedValueOnce(new Error("Try again later"))
    .mockImplementationOnce(async () => {
      vi.mocked(api.listSystemMembers).mockResolvedValue([]);
      return [];
    });
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <SystemAccessSettingsCard systemId="system-alpha" />
        </QueryClientProvider>
      </I18nProvider>
    </MantineProvider>,
  );

  const remove = page.getByRole("button", { name: "Remove access" });
  await remove.click();
  const dialog = page.getByRole("dialog", { name: "Remove teammate access?" });
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  await expect.element(cancel).toHaveFocus();
  await expect.element(dialog).toHaveTextContent(member.user_id);
  expect(api.removeSystemMember).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(remove).toHaveFocus();
  expect(api.removeSystemMember).not.toHaveBeenCalled();

  await remove.click();
  await dialog.getByRole("button", { name: "Remove access" }).click();
  await expect
    .element(dialog.getByRole("alert"))
    .toHaveTextContent("Try again later");
  expect(api.removeSystemMember).toHaveBeenCalledWith(
    "system-alpha",
    member.user_id,
  );
  await expect.element(dialog).toHaveTextContent(member.user_id);
  await dialog.getByRole("button", { name: "Remove access" }).click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect
    .element(
      page.getByRole("status").filter({ hasText: "Teammate access removed." }),
    )
    .toHaveTextContent("Teammate access removed.");
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  expect(api.removeSystemMember).toHaveBeenCalledTimes(2);
});
