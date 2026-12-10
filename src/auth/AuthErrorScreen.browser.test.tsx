import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../i18n";
import { AuthErrorScreen } from "./AuthRouteScreens";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("renders the authentication failed page and signs out on click", async () => {
  container = document.createElement("div");
  document.body.append(container);
  const onSignOut = vi.fn();

  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <AuthErrorScreen detail="access_denied" onSignOut={onSignOut} />
    </I18nProvider>,
  );

  await expect
    .element(
      page.getByRole("heading", { level: 1, name: "Authentication failed" }),
    )
    .toBeVisible();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent(
      "The sign-in did not complete at the identity provider.",
    );
  await expect.element(page.getByText("access_denied")).not.toBeInTheDocument();

  await page.getByRole("button", { name: "Sign out" }).click();
  expect(onSignOut).toHaveBeenCalledOnce();
});
