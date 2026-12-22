import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { ReportCatalogSearchControls } from "./ReportCatalogSearchControls";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("filters the System Report catalogue to reports unused by Flows", async () => {
  renderSearchControls();

  await page
    .getByRole("checkbox", { name: "Only Reports not used in a Flow" })
    .click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 Reports");
});

test("clears the active unused Reports filter", async () => {
  renderSearchControls();

  await page
    .getByRole("checkbox", { name: "Only Reports not used in a Flow" })
    .click();
  await page.getByRole("button", { name: "Clear filters" }).click();

  await expect
    .element(
      page.getByRole("checkbox", { name: "Only Reports not used in a Flow" }),
    )
    .not.toBeChecked();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 Reports");
});

test("does not present an inactive usage filter as selected", async () => {
  renderSearchControls({ usageFilterAvailable: false });

  await expect
    .element(
      page.getByRole("checkbox", { name: "Only Reports not used in a Flow" }),
    )
    .not.toBeChecked();
  await expect
    .element(
      page.getByRole("checkbox", { name: "Only Reports not used in a Flow" }),
    )
    .toBeDisabled();
});

function SearchControlsHarness({
  usageFilterAvailable = true,
}: {
  usageFilterAvailable?: boolean;
}) {
  const [unusedOnly, setUnusedOnly] = useState(false);

  return (
    <ReportCatalogSearchControls
      filteredCount={unusedOnly ? 1 : 2}
      onClearFilters={() => setUnusedOnly(false)}
      onQueryChange={() => undefined}
      onUnusedOnlyChange={setUnusedOnly}
      query=""
      totalCount={2}
      unusedOnly={unusedOnly}
      usageFilterAvailable={usageFilterAvailable}
    />
  );
}

function renderSearchControls({
  usageFilterAvailable,
}: {
  usageFilterAvailable?: boolean;
} = {}) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SearchControlsHarness usageFilterAvailable={usageFilterAvailable} />
      </I18nProvider>
    </MantineProvider>,
  );
}
