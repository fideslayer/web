import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../../api";
import {
  members,
  renderSettingsCard,
  chooseMemberRole,
} from "./system-access-directory.browser-test-fixture";
vi.mock("../../../../api", () => ({
  api: {
    listSystemMembers: vi.fn(),
    removeSystemMember: vi.fn(),
    upsertSystemMember: vi.fn(),
  },
}));

test("keeps active filters and updates their count after a role mutation invalidates members", async () => {
  let currentMembers = [...members];
  vi.mocked(api.listSystemMembers).mockImplementation(
    async () => currentMembers,
  );
  vi.mocked(api.upsertSystemMember).mockImplementation(
    async (_systemId, userId, role) => {
      currentMembers = currentMembers.map((member) =>
        member.user_id === userId ? { ...member, role } : member,
      );
      return currentMembers.find((member) => member.user_id === userId)!;
    },
  );
  renderSettingsCard();

  const search = page.getByRole("searchbox", { name: "Search teammates" });
  const roleFilter = page.getByRole("combobox", { name: "Filter by role" });
  await search.fill("beta");
  await roleFilter.selectOptions("owner");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 1 of 3 teammates.");

  await chooseMemberRole("auth0|Beta", "Manager");
  await expect
    .element(page.getByText("Teammate role saved.", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 0 of 3 teammates.");
  await expect.element(search).toHaveValue("beta");
  await expect.element(roleFilter).toHaveValue("owner");
  expect(api.upsertSystemMember).toHaveBeenCalledWith(
    "system-alpha",
    "auth0|Beta",
    "manager",
  );
});

test("retains the current filters when a role update fails", async () => {
  vi.mocked(api.listSystemMembers).mockResolvedValue(members);
  vi.mocked(api.upsertSystemMember).mockRejectedValue(
    new Error("Save unavailable"),
  );
  renderSettingsCard();

  const search = page.getByRole("searchbox", { name: "Search teammates" });
  const roleFilter = page.getByRole("combobox", { name: "Filter by role" });
  await search.fill("beta");
  await roleFilter.selectOptions("owner");
  await chooseMemberRole("auth0|Beta", "Manager");

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Save unavailable");
  await expect.element(search).toHaveValue("beta");
  await expect.element(roleFilter).toHaveValue("owner");
  await expect
    .element(page.getByRole("status", { name: "Search teammates" }))
    .toHaveTextContent("Showing 1 of 3 teammates.");
});
