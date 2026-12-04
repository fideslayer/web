import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { SessionExpiredScreen } from "./SessionExpiredScreen";

const title = "Your session expired";
const signInAgain = "Sign in again";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let signInCalls = 0;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  signInCalls = 0;
});

test("continues sign-in through the expired-session recovery action", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SessionExpiredScreen
          onSignIn={() => {
            signInCalls += 1;
          }}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await expect
    .element(page.getByRole("heading", { name: title }))
    .toBeVisible();
  await page.getByRole("button", { name: signInAgain }).click();

  expect(signInCalls).toBe(1);
});
