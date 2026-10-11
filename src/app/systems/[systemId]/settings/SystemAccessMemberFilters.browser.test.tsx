import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../../api";
import { I18nProvider } from "../../../../i18n";
import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";

vi.mock("../../../../api", () => ({
  api: {
    listSystemMembers: vi.fn(),
    removeSystemMember: vi.fn(),
    upsertSystemMember: vi.fn(),
  },
}));

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;

const members = [
  { system_id: "system-alpha", user_id: "auth0|ALICE", role: "owner" as const },
  {
    system_id: "system-alpha",
    user_id: "auth0|Marta",
    role: "manager" as const,
  },
  {
    system_id: "system-alpha",
    user_id: "auth0|viewer",
    role: "viewer" as const,
  },
];

afterEach(() => {
  root?.unmount();
  container?.remove();
  client?.clear();
  vi.resetAllMocks();
});

function render() {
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

async function selectRoleFilter(role: "All roles" | "Manager") {
  const filter = page.getByRole("textbox", { name: "Filter by role" });
  await filter.click();

  await page.getByRole("option", { name: role }).click();
}

test("combines trimmed user ID search with the role filter", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  render();

  const search = page.getByRole("textbox", { name: "Search teammates" });
  await search.fill("  mArTa ");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 3 teammates");
  await expect.element(page.getByText("auth0|Marta")).toBeVisible();
  await expect.element(page.getByText("auth0|ALICE")).not.toBeInTheDocument();

  await selectRoleFilter("Manager");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 3 teammates");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect.element(search).toHaveValue("");
  await expect.element(search).toHaveFocus();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 3 of 3 teammates");

  await search.fill("absent");
  await expect
    .element(page.getByText("No teammates match these filters."))
    .toBeVisible();
});

test("removes a filtered teammate and refreshes results", async () => {
  let currentMembers = [...members];
  vi.mocked(api.listSystemMembers).mockImplementation(
    async () => currentMembers,
  );
  vi.mocked(api.removeSystemMember).mockImplementation(
    async (_systemId, userId) => {
      currentMembers = currentMembers.filter(
        (member) => member.user_id !== userId,
      );
      return [];
    },
  );
  render();

  await page.getByRole("textbox", { name: "Search teammates" }).fill("marta");
  await page.getByRole("button", { name: "Remove access" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove teammate access?" });
  await dialog.getByRole("button", { name: "Remove access" }).click();

  expect(api.removeSystemMember).toHaveBeenCalledWith(
    "system-alpha",
    "auth0|Marta",
  );
  await expect
    .element(page.getByText("No teammates match these filters."))
    .toBeVisible();
  await expect
    .element(page.getByText("Showing 0 of 2 teammates"))
    .toHaveTextContent("Showing 0 of 2 teammates");
});
