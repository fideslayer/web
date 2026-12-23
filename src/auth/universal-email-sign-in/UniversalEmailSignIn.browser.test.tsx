import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { EmailCodeError, sendEmailCode } from "../email-code";
import { sendMagicLink } from "../magic-link/magic-link";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";

vi.mock("../email-code", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../email-code")>()),
  sendEmailCode: vi.fn(async () => undefined),
}));

// Same failure as the real sender when Auth0 is not configured in tests.
vi.mock("../magic-link/magic-link", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../magic-link/magic-link")>()),
  sendMagicLink: vi.fn(async () => {
    throw new Error("Auth0 is not configured.");
  }),
}));

const sendMock = vi.mocked(sendEmailCode);
const sendLinkMock = vi.mocked(sendMagicLink);

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  sendMock.mockClear();
  sendLinkMock.mockClear();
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

test("the email link button checks the address before it sends", async () => {
  mount(<UniversalEmailSignIn loginWithRedirect={() => Promise.resolve()} />);

  await page.getByLabelText("Email address").fill("abc");
  await page.getByRole("button", { name: "Email me a link" }).click();

  expect(sendLinkMock).not.toHaveBeenCalled();
});

test("the email field takes keyboard focus and Enter sends the code", async () => {
  mount(<UniversalEmailSignIn loginWithRedirect={() => Promise.resolve()} />);

  const field = page.getByLabelText("Email address");
  await field.fill("dev@acme.dev");
  const input = field.element();
  if (!(input instanceof HTMLInputElement))
    throw new Error("expected the email input");
  // Keyboard focus lands on the field; the heavy focus ring is checked in the story screenshots.
  expect(document.activeElement).toBe(input);

  input.form?.requestSubmit();

  // Enter runs the primary action, the code (issue #1194); the code entry then opens.
  await expect.element(page.getByRole("group")).toBeVisible();
  expect(sendMock).toHaveBeenCalledWith("dev@acme.dev");
});

test("Email me a code sends the code and opens the code entry", async () => {
  mount(<UniversalEmailSignIn loginWithRedirect={() => Promise.resolve()} />);

  await page.getByLabelText("Email address").fill(" dev@acme.dev ");
  await page.getByRole("button", { name: "Email me a code" }).click();

  await expect.element(page.getByRole("group")).toBeVisible();
  expect(sendMock).toHaveBeenCalledWith("dev@acme.dev");

  await page.getByRole("button", { name: "Use a different email" }).click();
  // Figma D5 214:3134: an empty, focused field with the options shown.
  const field = page.getByLabelText("Email address");
  await expect.element(field).toHaveValue("");
  await expect.element(field).toHaveFocus();
  await expect
    .element(field)
    .toHaveAttribute("placeholder", "name@company.com");
  await expect
    .element(page.getByRole("button", { name: "Email me a code" }))
    .toBeVisible();
});

test("a failed code send stays on the email step and says so", async () => {
  sendMock.mockRejectedValueOnce(new EmailCodeError("error"));
  mount(<UniversalEmailSignIn loginWithRedirect={() => Promise.resolve()} />);

  await page.getByLabelText("Email address").fill("dev@acme.dev");
  await page.getByRole("button", { name: "Email me a code" }).click();

  await expect
    .element(page.getByRole("status").getByText("We could not send the code"))
    .toBeVisible();
  expect(page.getByRole("group").query()).toBeNull();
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
