import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { FlowCatalogSearchControls } from "../FlowCatalogSearchControls";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("announces matching Flow totals and clears an active matching search", async () => {
  renderSearchControls();

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 Flows");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 Flows");
});

function SearchControlsHarness() {
  const [query, setQuery] = useState("checkout");
  const filteredCount = query ? 1 : 2;

  return (
    <FlowCatalogSearchControls
      filteredCount={filteredCount}
      hasFlows
      onQueryChange={setQuery}
      query={query}
      totalCount={2}
    />
  );
}

function renderSearchControls() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SearchControlsHarness />
      </I18nProvider>
    </MantineProvider>,
  );
}
