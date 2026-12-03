import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { MobileAgentLauncher } from "./MobileAgentLauncher";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function renderLauncher(onOpen: () => void) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MobileAgentLauncher onOpen={onOpen} />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("opens the agent from the mobile launcher", async () => {
  const openAgent = vi.fn();
  renderLauncher(openAgent);

  const launcher = page.getByRole("button", { name: "Open FidesLayer agent" });
  await expect.element(launcher).toBeVisible();

  await launcher.click();

  expect(openAgent).toHaveBeenCalledOnce();
});
