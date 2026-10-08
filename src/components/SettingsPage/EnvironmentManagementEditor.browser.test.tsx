import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider, type Locale } from "../../i18n";
import { EnvironmentManagementEditor } from "./EnvironmentManagementEditor";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
});

function renderEditor({
  empty = false,
  locale = "en",
}: { empty?: boolean; locale?: Locale } = {}) {
  const onCreateEnvironment = vi.fn();
  const onUpdate = vi.fn();
  const onRemove = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale={locale}>
        <EnvironmentManagementEditor
          environments={
            empty
              ? []
              : [
                  { id: "staging", name: "Staging", prompt: "Test staging" },
                  {
                    id: "production",
                    name: "Production",
                    prompt: "Test production",
                  },
                ]
          }
          error={null}
          loading={false}
          selectedId="staging"
          systemId="system-one"
          systemName="Storefront"
          systems={[]}
          onCreateEnvironment={onCreateEnvironment}
          onRemove={onRemove}
          onSelect={vi.fn()}
          onSystemRename={vi.fn()}
          onUpdate={onUpdate}
        />
      </I18nProvider>
    </MantineProvider>,
  );
  return { onCreateEnvironment, onUpdate, onRemove };
}

test("shows environment editing without system identity or access management", async () => {
  const actions = renderEditor();
  const name = page
    .getByRole("textbox", { name: "Environment name", exact: true })
    .first();
  await expect.element(name).toHaveValue("Staging");
  await name.fill("Preview");
  expect(actions.onUpdate).toHaveBeenCalledWith("staging", { name: "Preview" });
  await page
    .getByRole("button", { name: "Remove environment", exact: true })
    .first()
    .click();
  expect(actions.onRemove).toHaveBeenCalledWith("staging");
  expect(container?.textContent).not.toContain("Access policy");
  expect(container?.textContent).not.toContain("System display name");
  expect(container?.textContent).not.toContain(
    "Manage systems and environments",
  );
});

test("can create the first environment within the route system", async () => {
  const actions = renderEditor({ empty: true });
  await page
    .getByRole("button", { name: "Add environment", exact: true })
    .click();
  expect(actions.onCreateEnvironment).toHaveBeenCalledWith(
    "system-one",
    "Storefront",
  );
});

test("filters by environment name, preserves original positions, and clears the search", async () => {
  const actions = renderEditor();
  const search = page.getByRole("textbox", {
    name: "Search environments",
    exact: true,
  });

  await expect
    .element(page.getByRole("status").first())
    .toHaveTextContent("Showing 2 of 2 environments");
  await search.fill("PROD");
  await expect
    .element(page.getByRole("status").first())
    .toHaveTextContent("Showing 1 of 2 environments");
  await expect
    .element(page.getByText("environment 2", { exact: true }))
    .toBeVisible();

  await page
    .getByRole("button", { name: "Remove environment", exact: true })
    .click();
  expect(actions.onRemove).toHaveBeenCalledWith("production");

  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect.element(search).toHaveFocus();
  await expect
    .element(page.getByRole("status").first())
    .toHaveTextContent("Showing 2 of 2 environments");
  await expect
    .element(page.getByText("environment 1", { exact: true }))
    .toBeVisible();
});

test("shows localized no-match feedback and resets it", async () => {
  renderEditor({ locale: "he" });
  const search = page.getByRole("textbox", {
    name: "חיפוש סביבות",
    exact: true,
  });

  await search.fill("missing");
  await expect
    .element(page.getByText("אין סביבות התואמות לחיפוש הזה.", { exact: true }))
    .toBeVisible();
  await page
    .getByRole("button", { name: "ניקוי החיפוש", exact: true })
    .last()
    .click();
  await expect.element(search).toHaveFocus();
  await expect
    .element(page.getByText("Staging", { exact: true }))
    .toBeVisible();
});
