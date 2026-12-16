import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { MissingAuth0ConfigScreen } from "./MissingAuth0ConfigScreen";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("lists each missing Auth0 setting by name", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <MissingAuth0ConfigScreen
        missing={["VITE_AUTH0_DOMAIN", "VITE_AUTH0_CLIENT_ID"]}
      />
    </I18nProvider>,
  );

  await expect
    .element(
      page.getByRole("heading", {
        level: 1,
        name: "Auth0 configuration required",
      }),
    )
    .toBeVisible();
  await expect.element(page.getByText("VITE_AUTH0_DOMAIN")).toBeVisible();
  await expect.element(page.getByText("VITE_AUTH0_CLIENT_ID")).toBeVisible();
  await expect.element(page.getByText("missing").first()).toBeVisible();
});
