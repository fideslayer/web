import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";

import { TokenAccessResourceState } from "../TokenAccessResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("explains an unavailable token profile and retries recovery", async () => {
  const onRetry = vi.fn();
  renderTokenAccessResourceState("unavailable", onRetry);

  const alert = page.getByRole("alert", {
    name: "Token attribute access",
  });
  await expect
    .element(alert)
    .toHaveTextContent("We could not load your token access profile.");

  await page.getByRole("button", { name: "Retry" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

test("announces token profile loading", async () => {
  renderTokenAccessResourceState("loading", vi.fn());

  await expect.element(page.getByText("Loading token access…")).toBeVisible();
});

function renderTokenAccessResourceState(
  state: "loading" | "unavailable",
  onRetry: () => void,
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <TokenAccessResourceState
          isRetrying={false}
          onRetry={onRetry}
          state={state}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
