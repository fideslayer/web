import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { AuthLoadingScreen } from "../route-guards/AuthRouteScreens";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("renders the checking-session page with a busy progress status", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <AuthLoadingScreen />
    </I18nProvider>,
  );

  await expect
    .element(page.getByRole("main", { name: "Checking your session" }))
    .toBeVisible();
  await expect
    .element(
      page.getByRole("heading", { level: 1, name: "Checking your session" }),
    )
    .toBeVisible();
  await expect
    .element(page.getByRole("status"))
    .toHaveAttribute("aria-busy", "true");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Sign-in progress");
});
