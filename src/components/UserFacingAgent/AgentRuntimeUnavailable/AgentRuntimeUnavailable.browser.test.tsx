import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function renderRecoveryStatus(
  status: "connecting" | "network-error",
  onReconnect: () => void,
) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <AgentRuntimeUnavailable onReconnect={onReconnect} status={status} />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("reconnects the assistant after a network interruption", async () => {
  const reconnect = vi.fn();
  renderRecoveryStatus("network-error", reconnect);

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Assistant connection interrupted");

  await page.getByRole("button", { name: "Reconnect assistant" }).click();

  expect(reconnect).toHaveBeenCalledOnce();
});

test("disables recovery while the assistant is reconnecting", async () => {
  renderRecoveryStatus("connecting", vi.fn());

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Reconnecting assistant");
  await expect
    .element(page.getByRole("button", { name: "Reconnecting assistant…" }))
    .toBeDisabled();
});
