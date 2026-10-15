import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LogsSection } from "./LogsSection";

const logs = ["Starting run", "ERROR: failed\n  at fetch()", "Retry ready"];
let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
const originalClipboard = navigator.clipboard;
const originalExecCommand = document.execCommand;

function renderLogs(entries = logs) {
  if (!container) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <LogsSection logs={entries} />
      </I18nProvider>
    </MantineProvider>,
  );
}

function setClipboard(writeText: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: originalClipboard,
  });
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: originalExecCommand,
  });
});

test("copies filtered multiline logs with pending and success feedback", async () => {
  let finish: (() => void) | undefined;
  const writeText = vi.fn(
    () => new Promise<void>((resolve) => (finish = resolve)),
  );
  setClipboard(writeText);
  renderLogs();

  await page.getByRole("searchbox").fill("error");
  await page.getByRole("button", { name: "Copy visible logs" }).click();
  await expect
    .element(page.getByRole("button", { name: "Copying visible logs" }))
    .toBeDisabled();
  expect(writeText).toHaveBeenCalledWith("ERROR: failed\n  at fetch()");

  finish?.();
  await expect
    .element(page.getByText("Visible log entries copied to clipboard."))
    .toBeInTheDocument();
});

test("announces a copy failure and permits retry", async () => {
  let attempts = 0;
  const writeText = vi.fn(async () => {
    attempts += 1;
    if (attempts === 1) throw new Error("denied");
  });
  setClipboard(writeText);
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: undefined,
  });
  renderLogs();

  await page.getByRole("button", { name: "Copy visible logs" }).click();
  await expect
    .element(page.getByText("Could not copy visible logs. Try again."))
    .toBeInTheDocument();
  await page
    .getByRole("button", { name: "Retry copying visible logs" })
    .click();
  await expect
    .element(page.getByText("Visible log entries copied to clipboard."))
    .toBeInTheDocument();
  expect(writeText).toHaveBeenCalledTimes(2);
});

test("disables copying without visible logs and uses refreshed filtered logs", async () => {
  renderLogs([]);
  await expect
    .element(page.getByRole("button", { name: "Copy visible logs" }))
    .toBeDisabled();

  const writeText = vi.fn(async () => undefined);
  setClipboard(writeText);
  renderLogs(logs);
  await page.getByRole("searchbox").fill("error");
  renderLogs([...logs, "ERROR: second failure"]);
  await page.getByRole("button", { name: "Copy visible logs" }).click();

  expect(writeText).toHaveBeenCalledWith(
    "ERROR: failed\n  at fetch()\nERROR: second failure",
  );
});
