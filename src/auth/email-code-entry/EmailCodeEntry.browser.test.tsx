import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { EmailCodeEntry } from "./EmailCodeEntry";
import { verifyEmailCode } from "../email-code";
import { SignInError } from "../sign-in-error/sign-in-error";

vi.mock("../email-code", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../email-code")>()),
  verifyEmailCode: vi.fn(async () => undefined),
}));

const verifyMock = vi.mocked(verifyEmailCode);
let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

beforeEach(async () => {
  verifyMock.mockClear();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <EmailCodeEntry
        email="dev@acme.dev"
        loginWithRedirect={async () => undefined}
        onUseDifferentEmail={() => undefined}
        returnTo="/systems"
      />
    </I18nProvider>,
  );
  await expect.element(page.getByRole("group")).toBeVisible();
});

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function cells() {
  return Array.from(
    container?.querySelectorAll<HTMLInputElement>("input.email-code-cell") ??
      [],
  );
}

test("typing six digits verifies once when the sixth digit lands", async () => {
  cells()[0]?.focus();
  await userEvent.keyboard("482193");

  await expect.poll(() => verifyMock.mock.calls.length).toBe(1);
  expect(verifyMock.mock.calls[0]?.[0]).toMatchObject({
    email: "dev@acme.dev",
    code: "482193",
    returnTo: "/systems",
  });
});

test("pasting six digits fills every cell and verifies", async () => {
  const transfer = new DataTransfer();
  transfer.setData("text/plain", "482-193");
  cells()[0]?.dispatchEvent(
    new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true }),
  );

  await expect.poll(() => verifyMock.mock.calls.length).toBe(1);
  expect(verifyMock.mock.calls[0]?.[0]).toMatchObject({ code: "482193" });
  expect(
    cells()
      .map((cell) => cell.value)
      .join(""),
  ).toBe("482193");
});

test("backspace in an empty cell clears the previous digit and moves focus back", async () => {
  cells()[0]?.focus();
  await userEvent.keyboard("48");
  expect(cells()[1]?.value).toBe("8");

  await userEvent.keyboard("{Backspace}{Backspace}");
  expect(cells()[0]?.value).toBe("");
  expect(document.activeElement).toBe(cells()[0]);
  expect(verifyMock).not.toHaveBeenCalled();
});

test("a wrong code keeps the digits and shows the text status", async () => {
  verifyMock.mockRejectedValueOnce(new SignInError("wrong"));
  cells()[0]?.focus();
  await userEvent.keyboard("000000");

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("That code is not valid. Check it and try again.");
  expect(
    cells()
      .map((cell) => cell.value)
      .join(""),
  ).toBe("000000");
});

test("resend is disabled during the cooldown", async () => {
  await expect
    .element(page.getByRole("button", { name: /Resend in 30 s/ }))
    .toBeDisabled();
});

test("the spam hint stays visible while the code is verifying", async () => {
  verifyMock.mockImplementationOnce(() => new Promise(() => undefined));
  cells()[0]?.focus();
  await userEvent.keyboard("482193");

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Checking your code");
  await expect
    .element(page.getByText(/Check your spam folder too/))
    .toBeVisible();
});
