import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { SystemAccessMemberList } from "./SystemAccessMemberList";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const onRemove = vi.fn();
const onUpdateRole = vi.fn();
const members = [
  { system_id: "system-a", user_id: "auth0|ada", role: "owner" },
  { system_id: "system-a", user_id: "auth0|morgan", role: "manager" },
] as const;

function renderList(isSaving = false, empty = false) {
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
          members={empty ? [] : [...members]}
          onRemove={onRemove}
          onUpdateRole={onUpdateRole}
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
  vi.clearAllMocks();
});

test("filtered actions retain the selected member identity and pending protection", async () => {
  renderList();
  await page.getByRole("searchbox").fill("morgan");
  await page.getByRole("button", { name: "Remove access" }).click();
  expect(onRemove).toHaveBeenCalledWith("auth0|morgan");
  const role = page.getByRole("textbox", { name: "Role for auth0|morgan" });
  await role.click();
  await page.getByRole("option", { name: "Viewer", exact: true }).click();
  expect(onUpdateRole).toHaveBeenCalledWith("auth0|morgan", "viewer");
  renderList(true);
  await expect.element(role).toBeDisabled();
  await expect
    .element(page.getByRole("button", { name: "Remove access" }))
    .toBeDisabled();
});

test("a true empty membership list has no search controls", async () => {
  renderList(false, true);
  await expect
    .element(page.getByText("No teammates have access to this System yet."))
    .toBeVisible();
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
});
