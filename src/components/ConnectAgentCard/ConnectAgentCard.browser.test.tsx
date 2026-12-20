import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import {
  CONNECT_AGENT_DOCS_URL,
  ConnectAgentCard,
  FIDESLAYER_MCP_URL,
} from "./ConnectAgentCard";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const originalClipboard = navigator.clipboard;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: originalClipboard,
  });
});

test("shows the MCP URL, copies the agent prompt and links to the docs", async () => {
  const writeText = vi.fn(() => Promise.resolve());
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <ConnectAgentCard />
    </I18nProvider>,
  );

  await expect
    .element(page.getByRole("region", { name: "Connect your agent" }))
    .toBeVisible();
  await expect
    .element(page.getByText(FIDESLAYER_MCP_URL).first())
    .toBeVisible();
  await expect
    .element(page.getByRole("link", { name: /guide/i }))
    .toHaveAttribute("href", CONNECT_AGENT_DOCS_URL);

  await page.getByRole("button", { name: "Copy agent prompt" }).click();

  expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining(FIDESLAYER_MCP_URL),
  );
  await expect
    .element(page.getByRole("button", { name: "Agent prompt copied." }))
    .toBeVisible();
});
