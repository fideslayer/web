import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";

import { NotFoundScreen } from "./not-found-screen";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("shows the 404, explains the unknown route and links to systems and runs", async () => {
  renderNotFoundScreen();

  const heading = page.getByRole("heading", { name: "Page not found" });
  await expect.element(heading).toBeInTheDocument();

  await expect.element(page.getByText("404")).toBeVisible();

  const systemsLink = page.getByRole("link", { name: "Your systems" });
  await expect.element(systemsLink).toHaveAttribute("href", "/");

  const runsLink = page.getByRole("link", { name: "All runs" });
  await expect.element(runsLink).toBeInTheDocument();
  await expect.element(runsLink).toHaveAttribute("href", "/");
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
