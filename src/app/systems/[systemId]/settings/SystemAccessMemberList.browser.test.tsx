import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { SystemAccessMemberList } from "./SystemAccessMemberList";

const members = [
  { system_id: "system-a", user_id: "auth0|Ada.Admin", role: "owner" },
  { system_id: "system-a", user_id: "auth0|morgan", role: "manager" },
  { system_id: "system-a", user_id: "auth0|viewer", role: "viewer" },
] as const;

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

function renderList(systemId = "system-a") {
  if (!container) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemAccessMemberList
          key={systemId}
          isSaving={false}
          members={[...members]}
          onRemove={vi.fn()}
          onUpdateRole={vi.fn()}
          roleOptions={[
            { label: "Owner", value: "owner" },
            { label: "Manager", value: "manager" },
            { label: "Viewer", value: "viewer" },
          ]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("filters member IDs case-insensitively and clears the search accessibly", async () => {
  renderList();
  const search = page.getByRole("searchbox", {
    name: "Search teammate user IDs",
  });
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 3 of 3 teammates.");

  await search.fill("  ADA ");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 3 teammates.");
  await expect.element(page.getByText("auth0|Ada.Admin")).toBeVisible();
  await expect.element(page.getByText("auth0|morgan")).not.toBeInTheDocument();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect.element(page.getByText("auth0|morgan")).toBeVisible();
});

test("filters by role, reports no matches, and resets filters for a new System", async () => {
  renderList();
  const roleFilter = page.getByRole("textbox", { name: "Filter by role" });
  await userEvent.click(roleFilter);
  await page.getByRole("option", { name: "Manager" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 3 teammates.");
  await expect.element(page.getByText("auth0|morgan")).toBeVisible();

  await page.getByRole("searchbox").fill("missing");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("No teammates match these filters.");
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .not.toBeInTheDocument();

  renderList("system-b");
  await expect.element(page.getByRole("searchbox")).toHaveValue("");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 3 of 3 teammates.");
});
