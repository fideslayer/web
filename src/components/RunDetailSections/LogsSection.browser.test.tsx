import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LogsSection } from "./LogsSection";
import "@mantine/core/styles.css";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const logs = [
  "Starting run",
  "ERROR [api]: failed\n  at fetch()",
  "Retry ready",
];

function renderLogs(entries = logs, hidden = false) {
  if (!container) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <LogsSection logs={entries} isKubernetesRuntime={hidden} />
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

test("filters full entries and clears with keyboard focus restored", async () => {
  renderLogs();
  const search = page.getByRole("searchbox", { name: "Search run logs" });
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 3 of 3 log entries");
  await search.fill("error");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 3 log entries");
  await expect
    .element(page.getByText("ERROR [api]: failed", { exact: false }))
    .toHaveTextContent("at fetch()");
  await expect
    .element(page.getByText("Starting run", { exact: true }))
    .not.toBeInTheDocument();
  await page.getByRole("button", { name: "Clear log search" }).click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 3 of 3 log entries");
});

test("announces no matches and recovers without a network request", async () => {
  renderLogs();
  await page.getByRole("searchbox").fill("absent");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("No log entries match this search.");
  await page.getByRole("button", { name: "Clear log search" }).click();
  await expect
    .element(page.getByText("Retry ready", { exact: false }))
    .toBeVisible();
});

test("updates matching entries when refreshed logs arrive", async () => {
  renderLogs();
  await page.getByRole("searchbox").fill("error");
  renderLogs([...logs, "ERROR: second failure"]);
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 4 log entries");
  await expect.element(page.getByRole("searchbox")).toHaveValue("error");
});

test("distinguishes no available logs from no search matches", async () => {
  renderLogs([]);
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("No log entries are available for this run yet.");
  await expect
    .element(page.getByRole("button", { name: "Download matching logs" }))
    .toBeDisabled();
});

test("never exposes Kubernetes logs or their search controls outside developer mode", async () => {
  renderLogs(logs, true);
  await expect.element(page.getByText("Manual run actions")).toBeVisible();
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Download matching logs" }))
    .not.toBeInTheDocument();
  expect(container?.textContent).not.toContain("ERROR");
});
