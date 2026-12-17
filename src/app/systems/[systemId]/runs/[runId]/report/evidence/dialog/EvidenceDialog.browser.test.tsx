import type { ReactNode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  findPhrase,
  renderPhrase,
  unmountHarness,
} from "../evidence-phrase-harness";

// next/link needs the Next router, which this test does not mount. A plain anchor keeps the href.
vi.mock("next/link", () => ({
  default: ({
    children,
    className,
    href,
  }: {
    children: ReactNode;
    className?: string;
    href: string;
  }) => (
    <a className={className} href={href}>
      {children}
    </a>
  ),
}));

afterEach(unmountHarness);

test("press opens the dialog with Close first and the log lines", async () => {
  renderPhrase();
  const phrase = await findPhrase();

  await userEvent.click(phrase);

  await expect
    .element(page.getByText("Evidence for this sentence · Onboarding · Passed"))
    .toBeVisible();
  await expect.element(page.getByText("second line")).toBeVisible();
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe("Close"),
  );
});

test("Escape closes the dialog and returns focus to the phrase", async () => {
  renderPhrase();
  const phrase = await findPhrase();

  await userEvent.click(phrase);
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");

  await vi.waitFor(() =>
    expect(document.querySelector('[role="dialog"]')).toBeNull(),
  );
  await vi.waitFor(() => expect(document.activeElement).toBe(phrase));
});
