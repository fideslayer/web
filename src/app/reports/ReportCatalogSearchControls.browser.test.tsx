import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { ReportCatalogSearchControls } from "./ReportCatalogSearchControls";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("announces matching report totals and clears active readiness filters", async () => {
  renderSearchControls();

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 reports");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 reports");
  await page.getByRole("textbox", { name: "Template readiness" }).click();
  await page.getByRole("option", { name: "Template missing" }).click();
  await expect
    .element(page.getByRole("textbox", { name: "Template readiness" }))
    .toHaveValue("Template missing");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 reports");
});

function SearchControlsHarness() {
  const [query, setQuery] = useState("checkout");
  const [template, setTemplate] = useState<"all" | "configured" | "missing">(
    "configured",
  );
  const filteredCount = query || template !== "all" ? 1 : 2;

  return (
    <ReportCatalogSearchControls
      filteredCount={filteredCount}
      filters={{ query, template }}
      onClearFilters={() => {
        setQuery("");
        setTemplate("all");
      }}
      onFiltersChange={(filters) => {
        setQuery(filters.query);
        setTemplate(filters.template);
      }}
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
