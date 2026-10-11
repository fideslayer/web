import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider, type Locale } from "../../../../../i18n";
import { DEFAULT_SYSTEM_RUN_HISTORY_FILTERS } from "./historyFilterState";
import { RunHistoryFilters } from "./RunHistoryFilters";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("applies archive selections and clears them back to all runs", async () => {
  renderRunHistoryFilters("en");

  const archiveFilter = page.getByRole("combobox", { name: "Archive status" });
  await expect.element(archiveFilter).toHaveTextContent("All Runs");
  await expect.element(archiveFilter).toHaveTextContent("Not archived");
  await expect.element(archiveFilter).toHaveTextContent("Archived only");

  await archiveFilter.selectOptions("unarchived");
  await expect.element(archiveFilter).toHaveValue("unarchived");
  await expect
    .element(page.getByTestId("applied-archive-filter"))
    .toHaveTextContent("unarchived");

  await archiveFilter.selectOptions("archived");
  await expect.element(archiveFilter).toHaveValue("archived");
  await expect
    .element(page.getByTestId("applied-archive-filter"))
    .toHaveTextContent("archived");

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect.element(archiveFilter).toHaveValue("all");
  await expect
    .element(page.getByTestId("applied-archive-filter"))
    .toHaveTextContent("all");
});

test.each([
  ["en", "Archive status", "All Runs", "Not archived", "Archived only"],
  [
    "es",
    "Estado de archivo",
    "Todas las ejecuciones",
    "Sin archivar",
    "Solo archivadas",
  ],
  ["hi", "संग्रह स्थिति", "सभी रन", "संग्रहीत नहीं", "केवल संग्रहीत"],
  ["he", "מצב ארכיון", "כל ההרצות", "לא בארכיון", "בארכיון בלבד"],
] as const)(
  "renders archive options in %s",
  async (locale, label, allRuns, unarchived, archived) => {
    renderRunHistoryFilters(locale);

    const archiveFilter = page.getByRole("combobox", { name: label });
    await expect.element(archiveFilter).toHaveTextContent(allRuns);
    await expect.element(archiveFilter).toHaveTextContent(unarchived);
    await expect.element(archiveFilter).toHaveTextContent(archived);
  },
);

function RunHistoryFiltersHarness() {
  const [filters, setFilters] = useState(DEFAULT_SYSTEM_RUN_HISTORY_FILTERS);
  return (
    <>
      <RunHistoryFilters
        environmentKeys={[]}
        filters={filters}
        flows={[]}
        onChange={(update) => {
          setFilters((current) => update(current));
        }}
      />
      <output data-testid="applied-archive-filter">{filters.archive}</output>
    </>
  );
}

function renderRunHistoryFilters(locale: Locale) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale={locale}>
        <RunHistoryFiltersHarness />
      </I18nProvider>
    </MantineProvider>,
  );
}
