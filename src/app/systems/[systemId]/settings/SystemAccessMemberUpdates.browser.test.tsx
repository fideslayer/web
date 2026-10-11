import "@mantine/core/styles.css";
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

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient;
const members: SystemMember[] = [
  { system_id: "alpha", user_id: "auth0|alice", role: "owner" },
  { system_id: "alpha", user_id: "auth0|marta", role: "manager" },
];

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  client.clear();
  vi.resetAllMocks();
});

function render(systemId = "alpha") {
  if (!container) {
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <SystemAccessSettingsCard systemId={systemId} />
        </QueryClientProvider>
      </I18nProvider>
    </MantineProvider>,
  );
}

async function filterManagers() {
  await page.getByRole("textbox", { name: "Filter by role" }).click();
  await page.getByRole("option", { name: "Manager", exact: true }).click();
}

test("role-filtered updates use the existing mutation and refresh the list", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  vi.mocked(api.upsertSystemMember).mockImplementation(async () => {
    const updated = members.map((member) => ({
      ...member,
      role: "owner" as const,
    }));
    vi.mocked(api.listSystemMembers).mockResolvedValue(updated);
    return { system_id: "alpha", user_id: "auth0|marta", role: "owner" };
  });
  render();
  await filterManagers();
  await expect.element(page.getByText("auth0|alice")).not.toBeInTheDocument();
  await page.getByRole("textbox", { name: "Role for auth0|marta" }).click();
  await page.getByRole("option", { name: "Owner", exact: true }).click();
  await expect
    .poll(() => api.upsertSystemMember)
    .toHaveBeenCalledWith("alpha", "auth0|marta", "owner");
  await expect
    .element(page.getByText("Showing 0 of 2 teammates"))
    .toBeVisible();
  await expect.element(page.getByText("Teammate role saved.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect.element(page.getByText("auth0|marta")).toBeVisible();
});

test("changing Systems resets both filters", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  render();
  await filterManagers();
  await page.getByRole("textbox", { name: "Search teammates" }).fill("marta");
  render("beta");
  await expect
    .element(page.getByRole("textbox", { name: "Search teammates" }))
    .toHaveValue("");
  await expect
    .element(page.getByRole("textbox", { name: "Filter by role" }))
    .toHaveValue("All roles");
  await expect
    .element(page.getByText("Showing 2 of 2 teammates"))
    .toBeVisible();
});

test("empty membership keeps the add form instead of showing no search matches", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue([]);
  render();
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  await expect
    .element(page.getByRole("textbox", { name: "Search teammates" }))
    .not.toBeInTheDocument();
  await expect
    .element(page.getByRole("textbox", { name: "Teammate user ID" }))
    .toBeVisible();
});
