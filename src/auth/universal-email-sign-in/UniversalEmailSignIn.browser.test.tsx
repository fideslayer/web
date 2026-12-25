import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { reportSignInFailure } from "../diagnostics/auth0-token-diagnostics";
import { sendEmailCode } from "../email-code";
import { SignInError } from "../sign-in-error/sign-in-error";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";
vi.mock("../email-code", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../email-code")>()),
  sendEmailCode: vi.fn(async () => undefined),
}));

vi.mock("../diagnostics/auth0-token-diagnostics", () => ({
  reportSignInFailure: vi.fn(),
}));

const sendMock = vi.mocked(sendEmailCode);

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  sendMock.mockClear();
  vi.mocked(reportSignInFailure).mockClear();
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function mount(
  props: Partial<Parameters<typeof UniversalEmailSignIn>[0]> = {},
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <UniversalEmailSignIn
          loginWithRedirect={() => Promise.resolve()}
          {...props}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("a failed link send shows the send error and keeps the address", async () => {
  mount();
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
  expect(reportSignInFailure).toHaveBeenCalledOnce();
});

test("the email field takes keyboard focus and Enter sends the link", async () => {
  mount();
  const field = page.getByLabelText("Email address");
  await field.fill("dev@acme.dev");
  const input = field.element();
  if (!(input instanceof HTMLInputElement))
    throw new Error("expected the email input");
  // Keyboard focus lands on the field; the heavy focus ring is checked in the story screenshots.
  expect(document.activeElement).toBe(input);
  input.form?.requestSubmit();
  // Enter runs the primary action, the magic link; the mock never opens a URL, so it ends in the link error.
  await expect
    .element(page.getByRole("status").getByText("We could not send the link"))
    .toBeVisible();
  expect(sendMock).not.toHaveBeenCalled();
});

test("Email me a code sends the code and opens the code entry", async () => {
  mount();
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
  sendMock.mockRejectedValueOnce(new SignInError("error"));
  mount();

  await page.getByLabelText("Email address").fill("dev@acme.dev");
  await page.getByRole("button", { name: "Email me a code" }).click();

  await expect
    .element(page.getByRole("status").getByText("We could not send the code"))
    .toBeVisible();
  expect(page.getByRole("group").query()).toBeNull();
  expect(reportSignInFailure).toHaveBeenCalledOnce();
});

test("the link sent state offers the detected inbox and a way back", async () => {
  mount({ initialEmail: "dev@gmail.com", initialLinkSent: true });

  await expect
    .element(page.getByRole("heading", { level: 1, name: "Almost signed in" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Link sent to dev@gmail.com");
  const steps = page.getByRole("listitem");
  await expect.element(steps.nth(0)).toHaveTextContent("Link sentDone");
  await expect
    .element(steps.nth(1))
    .toHaveTextContent("Click the link in your email");
  await expect.element(steps.nth(1)).toHaveAttribute("aria-current", "step");
  await expect.element(steps.nth(2)).toHaveTextContent("Signed in");
  await expect
    .element(page.getByRole("link", { name: "Open inbox" }))
    .toHaveAttribute("href", "https://mail.google.com/mail/u/0/#inbox");
  await expect
    .element(page.getByRole("button", { name: "Use a different email" }))
    .toBeVisible();
});

test("an unknown mail domain opens the mail app and can go back", async () => {
  mount({ initialEmail: "dev@acme.dev", initialLinkSent: true });
  const back = page.getByRole("button", { name: "Use a different email" });
  const inbox = page.getByRole("link", { name: "Open inbox" });
  await expect.element(inbox).toHaveAttribute("href", "mailto:");
  await back.click();
  await expect
    .element(page.getByLabelText("Email address"))
    .toHaveValue("dev@acme.dev");
});
