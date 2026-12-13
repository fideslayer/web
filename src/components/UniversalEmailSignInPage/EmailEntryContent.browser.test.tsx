import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { EMAIL_SIGN_IN_COPY } from "../../auth/email-sign-in-copy";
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
          onEmailChange={() => undefined}
          onSendCode={() => undefined}
          onSendLink={() => undefined}
          phase="idle"
        />
      </I18nProvider>
    </MantineProvider>,
  );

  const input = page.getByRole("textbox");
  const options = container.querySelector(".ue-options");
  await expect.element(input).toBeVisible();
  expect(options?.getAttribute("data-visible")).toBe("false");

  await input.click();
  expect(options?.getAttribute("data-visible")).toBe("true");

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  expect(options?.getAttribute("data-visible")).toBe("true");
});
