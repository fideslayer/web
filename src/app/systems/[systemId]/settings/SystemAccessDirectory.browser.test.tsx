import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../../api";
import {
  members,
  renderSettingsCard,
} from "./system-access-directory.browser-test-fixture";
vi.mock("../../../../api", () => ({
  api: {
    listSystemMembers: vi.fn(),
    removeSystemMember: vi.fn(),
    upsertSystemMember: vi.fn(),
  },
}));

test("filters user IDs case-insensitively after trimming and combines the role filter", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  renderSettingsCard();

  const search = page.getByRole("searchbox", { name: "Search teammates" });
  const roleFilter = page.getByRole("combobox", { name: "Filter by role" });
  const clear = page.getByRole("button", { name: "Clear filters" });
  await expect.element(clear).toBeDisabled();
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 3 of 3 teammates.");

  await search.fill("  auth0|bEtA  ");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 1 of 3 teammates.");
  await expect
    .element(page.getByText("auth0|Beta", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText("auth0|Alpha", { exact: true }))
    .not.toBeInTheDocument();

  await roleFilter.selectOptions("owner");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 1 of 3 teammates.");

  await roleFilter.selectOptions("viewer");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 0 of 3 teammates.");
  await expect
    .element(page.getByText("Try another user ID or clear the filters."))
    .toBeVisible();
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .not.toBeInTheDocument();

  await clear.click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect.element(roleFilter).toHaveValue("all");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 3 of 3 teammates.");
});

test("distinguishes a genuinely empty directory from filter results with no matches", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue([]);
  renderSettingsCard();

  const search = page.getByRole("searchbox", { name: "Search teammates" });
  const clear = page.getByRole("button", { name: "Clear filters" });
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  await expect.element(clear).toBeDisabled();

  await search.fill("absent");
  await expect
    .element(page.getByText("No teammates match your filters."))
    .not.toBeInTheDocument();
});

test("only enables the directory after failed member loading is retried successfully", async () => {
  vi.mocked(api.listSystemMembers)
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValueOnce(members);
  renderSettingsCard();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("System members could not be loaded");
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .not.toBeInTheDocument();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect
    .element(page.getByRole("searchbox", { name: "Search teammates" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 3 of 3 teammates.");
  expect(api.upsertSystemMember).not.toHaveBeenCalled();
});
