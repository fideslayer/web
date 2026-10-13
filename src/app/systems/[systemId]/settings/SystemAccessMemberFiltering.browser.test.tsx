import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../../api";
import { I18nProvider } from "../../../../i18n";
import type { SystemMember } from "../../../../systemAccessTypes";
import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";

vi.mock("../../../../api", () => ({
  api: {
    listSystemMembers: vi.fn(),
    removeSystemMember: vi.fn(),
    upsertSystemMember: vi.fn(),
  },
}));

const members: SystemMember[] = (
  [
    ["auth0|Alpha-owner", "owner"],
    ["auth0|Manager-teammate", "manager"],
    ["auth0|Viewer-teammate", "viewer"],
  ] as const
).map(([user_id, role]) => ({
  system_id: "system-alpha",
  user_id,
  role,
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

function renderCard() {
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
}

async function expectStatus(text: string) {
  await expect.element(page.getByRole("status").last()).toHaveTextContent(text);
}

async function expectFiltersHidden() {
  await expect
    .element(page.getByRole("searchbox", { name: "Search teammates" }))
    .not.toBeInTheDocument();
  await expect
    .element(page.getByRole("combobox", { name: "Filter by role" }))
    .not.toBeInTheDocument();
}

test("filters teammates with trimmed case-insensitive search and role intersection", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  renderCard();

  const search = page.getByRole("searchbox", { name: "Search teammates" });
  const roleFilter = page.getByRole("combobox", { name: "Filter by role" });
  await expectStatus("Showing 3 of 3 teammates.");
  await expect
    .element(page.getByRole("button", { name: "Add teammate" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Remove access" }).first())
    .toBeVisible();

  await search.fill("  ALPHA  ");
  await expectStatus("Showing 1 of 3 teammates.");
  await expect.element(page.getByText("auth0|Alpha-owner")).toBeVisible();
  await expect
    .element(page.getByText("auth0|Manager-teammate"))
    .not.toBeInTheDocument();

  await roleFilter.selectOptions("manager");
  await expectStatus("No teammates match these filters.");
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .not.toBeInTheDocument();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expectStatus("Showing 3 of 3 teammates.");
});

test("removes the filtered teammate and refreshes filtered query data", async () => {
  const remainingMembers = members.slice(0, 2);
  vi.mocked(api.listSystemMembers)
    .mockResolvedValueOnce(members)
    .mockResolvedValueOnce(remainingMembers);
  vi.mocked(api.removeSystemMember).mockResolvedValue(remainingMembers);
  renderCard();

  await page.getByRole("searchbox").fill("viewer");
  await page
    .getByRole("combobox", { name: "Filter by role" })
    .selectOptions("viewer");
  await expectStatus("Showing 1 of 3 teammates.");

  await page.getByRole("button", { name: "Remove access" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove teammate access?" });
  await expect.element(dialog).toHaveTextContent("auth0|Viewer-teammate");
  await dialog.getByRole("button", { name: "Remove access" }).click();

  expect(api.removeSystemMember).toHaveBeenCalledWith(
    "system-alpha",
    "auth0|Viewer-teammate",
  );
  await expectStatus("No teammates match these filters.");
  await expect
    .element(page.getByText("auth0|Viewer-teammate"))
    .not.toBeInTheDocument();
  expect(api.listSystemMembers).toHaveBeenCalledTimes(2);
});

test("does not expose teammate filters while the member query is loading", async () => {
  vi.mocked(api.listSystemMembers).mockImplementation(
    () => new Promise(() => undefined),
  );
  renderCard();

  await expect.element(page.getByText("Loading System members…")).toBeVisible();
  await expectFiltersHidden();
});

test("does not expose teammate filters when the member query fails", async () => {
  vi.mocked(api.listSystemMembers).mockRejectedValue(new Error("Unavailable"));
  renderCard();

  await expect.element(page.getByRole("alert")).toBeVisible();
  await expectFiltersHidden();
});
