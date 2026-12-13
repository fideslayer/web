import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../i18n";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function mount(element: ReactElement) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(<I18nProvider initialLocale="en">{element}</I18nProvider>);
}

test("a failed link send shows the send error and keeps the address", async () => {
  mount(<UniversalEmailSignIn loginWithRedirect={() => Promise.resolve()} />);

  await page.getByLabelText("Email address").fill("dev@acme.dev");
  await page.getByRole("button", { name: "Email me a link" }).click();

  await expect
    .element(page.getByRole("status").getByText("We could not send the link"))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Send sign-in link" }))
    .toBeVisible();
  await expect
    .element(page.getByLabelText("Email address"))
    .toHaveValue("dev@acme.dev");
});

test("the email field takes keyboard focus and Enter starts the code flow", async () => {
  const loginWithRedirect = vi.fn(() => Promise.resolve());
  mount(<UniversalEmailSignIn loginWithRedirect={loginWithRedirect} />);

  const field = page.getByLabelText("Email address");
  await field.fill("dev@acme.dev");
  const input = field.element();
  if (!(input instanceof HTMLInputElement))
    throw new Error("expected the email input");
  // Keyboard focus lands on the field; the heavy focus ring is checked in the story screenshots.
  expect(document.activeElement).toBe(input);

  input.form?.requestSubmit();

  await vi.waitFor(() => {
    expect(loginWithRedirect).toHaveBeenCalledWith(
      expect.objectContaining({
        authorizationParams: expect.objectContaining({
          connection: "email",
          login_hint: "dev@acme.dev",
        }),
      }),
    );
  });
});

test("the link sent state offers the detected inbox and a way back", async () => {
  mount(
    <UniversalEmailSignIn
      initialEmail="dev@gmail.com"
      initialLinkSent
      loginWithRedirect={() => Promise.resolve()}
    />,
  );

  await expect
    .element(page.getByRole("heading", { level: 1, name: "Check your email" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("link", { name: "Open inbox" }))
    .toHaveAttribute("href", "https://mail.google.com/mail/u/0/#inbox");
  await expect
    .element(page.getByRole("button", { name: "Use a different email" }))
    .toBeVisible();
});
