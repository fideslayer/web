import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LogsSection } from "./LogsSection";
import "@mantine/core/styles.css";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);
const started = "Download started. Check your browser's download location.";

function renderLogs(
  logs: string[],
  devMode = false,
  isKubernetesRuntime = false,
) {
  if (!container) {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  root?.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <LogsSection {...{ devMode, isKubernetesRuntime, logs }} />
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

test("downloads matching logs and clears initiated feedback after refreshed logs", async () => {
  const logs = ["first", "ERROR: α\nnext line", "last"];
  renderLogs(logs);
  const downloaded: Blob[] = [];
  URL.createObjectURL = (value) => {
    if (value instanceof Blob) downloaded.push(value);
    return "blob:run-log-download";
  };
  URL.revokeObjectURL = vi.fn();
  const search = page.getByRole("searchbox");
  const button = page.getByRole("button", { name: "Download matching logs" });
  await search.fill("error");
  await button.click();
  await expect.element(page.getByText(started)).toBeVisible();
  expect(downloaded).toHaveLength(1);
  expect(await downloaded[0]?.text()).toBe("ERROR: α\nnext line");

  await search.fill("first");
  await expect.element(page.getByText(started)).not.toBeInTheDocument();
  await button.click();
  await expect.element(page.getByText(started)).toBeVisible();
  renderLogs([...logs, "first refreshed"]);
  await expect.element(page.getByText(started)).not.toBeInTheDocument();
});

test("retry recovers after a failed download", async () => {
  renderLogs(["Retry ready"]);
  let attempts = 0;
  URL.createObjectURL = () => {
    attempts += 1;
    if (attempts === 1) throw new Error("blocked");
    return "blob:run-log-download";
  };
  const button = page.getByRole("button", { name: "Download matching logs" });
  await button.click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("The download could not be started. Try again.");
  await button.click();
  await expect.element(page.getByText(started)).toBeVisible();
  expect(attempts).toBe(2);
});

test("allows Kubernetes log downloads in developer mode", async () => {
  renderLogs(["Developer log"], true, true);
  URL.createObjectURL = vi.fn(() => "blob:run-log-download");
  const button = page.getByRole("button", { name: "Download matching logs" });
  await expect.element(button).toBeEnabled();
  await button.click();
  await expect.element(page.getByText(started)).toBeVisible();
});
