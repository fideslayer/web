import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import type { SystemMember } from "../../../../systemAccessTypes";
import { SystemAccessMemberList } from "./SystemAccessMemberList";

const members: SystemMember[] = [
  { system_id: "alpha", user_id: "auth0|Alice", role: "owner" },
  { system_id: "alpha", user_id: "auth0|Bob", role: "viewer" },
  { system_id: "alpha", user_id: "auth0|Carol", role: "manager" },
];
const roleOptions = [
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "viewer", label: "Viewer" },
];
const onRemove = vi.fn();
const onUpdateRole = vi.fn();
let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

function render(list = members, isSaving = false) {
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemAccessMemberList
          isSaving={isSaving}
          members={list}
          onRemove={onRemove}
          onUpdateRole={onUpdateRole}
          roleOptions={roleOptions}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root.unmount();
  container.remove();

  vi.clearAllMocks();
});

test("search and role filters combine, explain no matches, and clear with focus recovery", async () => {
  render();
  const search = page.getByRole("searchbox");
  await search.fill("  ALICE  ");
  await expect
    .element(page.getByText("Showing 1 of 3 teammates"))
    .toBeVisible();
  await expect
    .element(page.getByText("auth0|Alice", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText("auth0|Bob", { exact: true }))
    .not.toBeInTheDocument();
  await page.getByRole("textbox", { name: "Filter by role" }).click();
  await page.getByRole("option", { name: "Viewer", exact: true }).click();
  await expect
    .element(page.getByText("No teammates match these filters."))
    .toBeVisible();
  await expect
    .element(page.getByText("Showing 0 of 3 teammates"))
    .toBeVisible();
  expect(onRemove).not.toHaveBeenCalled();
  expect(onUpdateRole).not.toHaveBeenCalled();
  await page.getByRole("button", { name: "Clear member filters" }).click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect
    .element(page.getByText("Showing 3 of 3 teammates"))
    .toBeVisible();
});

test("filtered rows retain exact mutation targets and react to refreshed members", async () => {
  render();
  await page.getByRole("searchbox").fill("bob");
  await page.getByRole("button", { name: "Remove access" }).click();
  expect(onRemove).toHaveBeenCalledWith("auth0|Bob");
  await page.getByRole("textbox", { name: "Role for auth0|Bob" }).click();
  await page.getByRole("option", { name: "Manager", exact: true }).click();
  expect(onUpdateRole).toHaveBeenCalledWith("auth0|Bob", "manager");
  render(members, true);
  await expect
    .element(page.getByRole("button", { name: "Remove access" }))
    .toBeDisabled();
  render(members.filter((member) => member.user_id !== "auth0|Bob"));
  await expect
    .element(page.getByText("Showing 0 of 2 teammates"))
    .toBeVisible();
  await expect.element(page.getByRole("searchbox")).toHaveValue("bob");
});

test("empty membership is distinct from filtered results", async () => {
  render([]);
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
});
