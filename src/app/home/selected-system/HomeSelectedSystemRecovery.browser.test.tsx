import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";

import { HomeSelectedSystemRecovery } from "./HomeSelectedSystemRecovery";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("explains stale System selection and returns to the System list", async () => {
  const onReturnToSystems = vi.fn();
  renderHomeSelectedSystemRecovery(onReturnToSystems);

  const alert = page.getByRole("alert", {
    name: "Selected System is unavailable",
  });
  await expect
    .element(alert)
    .toHaveTextContent("may have been removed or is no longer available");

  await page.getByRole("button", { name: "Return to Systems" }).click();
  expect(onReturnToSystems).toHaveBeenCalledOnce();
});

function renderHomeSelectedSystemRecovery(onReturnToSystems: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <HomeSelectedSystemRecovery onReturnToSystems={onReturnToSystems} />
      </I18nProvider>
    </MantineProvider>,
  );
}
