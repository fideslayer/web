import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { MobileAgentLauncher } from "../mobile-launcher/MobileAgentLauncher";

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
      <MobileAgentLauncher onOpen={onOpen} />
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
