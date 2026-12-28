import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { AuthErrorScreen } from "../route-guards/AuthRouteScreens";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function renderErrorScreen(onSignOut: () => void) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <AuthErrorScreen
          detail="The login was cancelled at the identity provider."
          onSignOut={onSignOut}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("renders the error page with an alert status and no provider code", async () => {
  renderErrorScreen(() => undefined);

  await expect
    .element(
      page.getByRole("heading", { level: 1, name: "Authentication failed" }),
    )
    .toBeVisible();
  const alert = page.getByRole("alert");
  await expect
    .element(alert)
    .toHaveTextContent("The login was cancelled at the identity provider.");
  await expect.element(alert).not.toHaveTextContent("access_denied");
});

test("sign out button calls the sign-out handler", async () => {
  const onSignOut = vi.fn();
  renderErrorScreen(onSignOut);

  await page.getByRole("button", { name: "Sign out" }).click();

  expect(onSignOut).toHaveBeenCalledOnce();
});
