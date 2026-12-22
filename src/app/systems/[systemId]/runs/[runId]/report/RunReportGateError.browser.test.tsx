import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../i18n";
import { RunReportView } from "./RunReportView";

// The app header needs the whole signed-in shell; this test covers the report body only.
vi.mock("../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => null,
}));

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

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("a gate error shows the registry error as an alert", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <RunReportView
        systemId="payments"
        runId="run_1"
        state="gate-error"
        report={{ flows: [], failedFlowIds: [], summary: "" }}
        manifest={[]}
        prUrl={null}
        search=""
        isError={false}
      />
    </I18nProvider>,
  );

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent(
      "The registry verdict could not be loaded. Reload the page to try again.",
    );
});
