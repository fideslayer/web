import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import type { SystemMember } from "../../../../systemAccessTypes";
import { SystemAccessMemberList } from "./SystemAccessMemberList";

const members: SystemMember[] = [
  { system_id: "system-one", user_id: "auth0|Alpha", role: "owner" },
  { system_id: "system-one", user_id: "auth0|Beta", role: "viewer" },
];
const roleOptions = [
  { label: "Owner", value: "owner" },
  { label: "Manager", value: "manager" },
  { label: "Viewer", value: "viewer" },
];
let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

function renderMemberList(
  nextMembers = members,
  systemId = "system-one",
  isSaving = false,
) {
  const onRemove = vi.fn();
  const onUpdateRole = vi.fn();
  if (!container) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemAccessMemberList
          isSaving={isSaving}
          members={nextMembers}
          onRemove={onRemove}
          onUpdateRole={onUpdateRole}
          roleOptions={roleOptions}
          systemId={systemId}
        />
      </I18nProvider>
    </MantineProvider>,
  );
  return { onRemove, onUpdateRole };
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("filters user IDs case-insensitively after trimming search whitespace", async () => {
  renderMemberList();
  const search = page.getByRole("searchbox", { name: "Search teammates" });
  await search.fill("  ALPHA ");

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 teammates");
  await expect.element(page.getByText("auth0|Alpha")).toBeVisible();
  await expect.element(page.getByText("auth0|Beta")).not.toBeInTheDocument();
});

test("announces no matches and clears search by keyboard with focus restored", async () => {
  renderMemberList();
  const search = page.getByRole("searchbox", { name: "Search teammates" });
  await search.fill("missing");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("No teammates match this search.");

  const clear = page.getByRole("button", { name: "Clear teammate search" });
  clear.element().focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 teammates");
});

test("keeps the query when refreshed members arrive", async () => {
  renderMemberList();
  const search = page.getByRole("searchbox", { name: "Search teammates" });
  await search.fill("beta");
  renderMemberList([...members, { ...members[1], user_id: "auth0|Beta-two" }]);

  await expect.element(search).toHaveValue("beta");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 3 teammates");
});

test("targets the filtered user and disables actions while saving", async () => {
  const actions = renderMemberList();
  await page.getByRole("searchbox").fill("beta");
  await page.getByRole("textbox", { name: "Role for auth0|Beta" }).click();
  await page.getByRole("option", { name: "Manager", exact: true }).click();
  expect(actions.onUpdateRole).toHaveBeenCalledWith("auth0|Beta", "manager");
  await page.getByRole("button", { name: "Remove access" }).click();
  expect(actions.onRemove).toHaveBeenCalledWith("auth0|Beta");

  renderMemberList(members, "system-one", true);
  await expect
    .element(page.getByRole("textbox", { name: "Role for auth0|Beta" }))
    .toBeDisabled();
  await expect
    .element(page.getByRole("button", { name: "Remove access" }))
    .toBeDisabled();
});

test("whitespace matches all members, but an empty membership has no search", async () => {
  renderMemberList();
  await page.getByRole("searchbox").fill("   ");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 teammates");
  renderMemberList([]);
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
});

test("clears a query when the selected System changes", async () => {
  renderMemberList();
  const search = page.getByRole("searchbox", { name: "Search teammates" });
  await search.fill("beta");
  renderMemberList(members, "system-two");

  await expect.element(search).toHaveValue("");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 teammates");
});
