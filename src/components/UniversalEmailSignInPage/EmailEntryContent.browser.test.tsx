import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { EMAIL_SIGN_IN_COPY } from "../../auth/email-sign-in/email-sign-in-copy";
import { I18nProvider } from "../../i18n";
import { EmailEntryContent } from "./EmailEntryContent";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

// Safari and iOS do not focus a button on click, so the options must stay once
// the field was focused, even after the field loses focus.
test("keeps the sign-in options after the email field loses focus", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <EmailEntryContent
          address=""
          codeBusy={false}
          codeError={null}
          copy={EMAIL_SIGN_IN_COPY.en}
          differentEmail={false}
          email=""
          formRef={{ current: null }}
          lastUsed={false}
          onEmailChange={() => undefined}
          onSendCode={() => undefined}
          onSendLink={() => undefined}
          phase="idle"
          signInState={{ kind: "first-visit" }}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  const input = page.getByRole("textbox");
  // createRoot renders async: query the options only once the field shows.
  await expect.element(input).toBeVisible();
  const visible = () =>
    container?.querySelector<HTMLElement>(".ue-options")?.dataset.visible;
  expect(visible()).toBe("false");

  await input.click();
  await expect.poll(visible).toBe("true");

  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
  await expect.poll(visible).toBe("true");
});

// Issue #1194: the code is the main action, and each option has a one-line hint under it.
test("shows the code as the main action with a hint under each option", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <EmailEntryContent
          address=""
          codeBusy={false}
          codeError={null}
          copy={EMAIL_SIGN_IN_COPY.en}
          differentEmail={false}
          email=""
          formRef={{ current: null }}
          lastUsed={false}
          onEmailChange={() => undefined}
          onSendCode={() => undefined}
          onSendLink={() => undefined}
          phase="idle"
          signInState={{ kind: "first-visit" }}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await expect.element(page.getByRole("textbox")).toBeVisible();
  await page.getByRole("textbox").click();

  const primary = container.querySelector<HTMLButtonElement>(".ue-button-ink");
  expect(primary?.textContent).toContain(EMAIL_SIGN_IN_COPY.en.code);
  const hints = [...container.querySelectorAll(".ue-option-hint")].map(
    (node) => node.textContent,
  );
  expect(hints).toEqual([
    EMAIL_SIGN_IN_COPY.en.codeHint,
    EMAIL_SIGN_IN_COPY.en.linkHint,
  ]);
});
