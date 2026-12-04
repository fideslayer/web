import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../i18n";

import { NotFoundScreen } from "./not-found-screen";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("explains the unknown route and links back to the workspace home", async () => {
  renderNotFoundScreen();

  const heading = page.getByRole("heading", { name: "Page not found" });
  await expect.element(heading).toBeInTheDocument();

  const homeLink = page.getByRole("link", { name: "Back to home" });
  await expect.element(homeLink).toHaveAttribute("href", "/");
});

function renderNotFoundScreen() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <NotFoundScreen />
      </I18nProvider>
    </MantineProvider>,
  );
}
