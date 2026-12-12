import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { SessionExpiredScreen } from "./SessionExpiredScreen";

const title = "You were signed out";
const signInAgain = "Sign in again";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let signInCalls = 0;
let differentAccountCalls = 0;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  signInCalls = 0;
  differentAccountCalls = 0;
});

function renderScreen() {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SessionExpiredScreen
          onDifferentAccount={() => {
            differentAccountCalls += 1;
          }}
          onSignIn={() => {
            signInCalls += 1;
          }}
          returnTo="/runs/example"
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("continues sign-in through the expired-session recovery action", async () => {
  renderScreen();

  await expect
    .element(page.getByRole("heading", { name: title }))
    .toBeVisible();
  await page.getByRole("button", { name: signInAgain }).click();

  expect(signInCalls).toBe(1);
});

test("explains the sign-out and offers a different account", async () => {
  renderScreen();

  await page.getByRole("button", { name: "Why do sessions expire?" }).click();
  await expect
    .element(page.getByText("Signing in again takes one email link or code."))
    .toBeVisible();
  await page.getByRole("button", { name: "Use a different account" }).click();

  expect(differentAccountCalls).toBe(1);
});
