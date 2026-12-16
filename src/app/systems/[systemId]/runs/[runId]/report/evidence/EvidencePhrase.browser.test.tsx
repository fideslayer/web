import type { ReactNode } from "react";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import type { AgentSummarySpan } from "../../../../../../../apiTypes";
import { I18nProvider } from "../../../../../../../i18n";
import { EvidencePhrase } from "./EvidencePhrase";
import { SummaryText } from "./SummaryText";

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

const span: AgentSummarySpan = {
  text: "Intro banner hidden",
  flow_id: "onboarding",
  evidence: [
    { kind: "step", step_key: "03" },
    { kind: "log", artifact_id: "log_1", start_line: 1, end_line: 2 },
  ],
};

function renderPhrase() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <EvidencePhrase
          failed={false}
          flowName="Onboarding"
          logs={["first line", "second line"]}
          manifest={[]}
          runId="run_1"
          span={span}
          systemId="payments"
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

/** Waits for React to paint the phrase button. */
function findPhrase() {
  return vi.waitFor(() => {
    const phrase =
      document.querySelector<HTMLButtonElement>(".evidence-phrase");
    if (!phrase) throw new Error("phrase button is not rendered yet");
    return phrase;
  });
}

test("hover shows the tooltip with the title and the detail line", async () => {
  renderPhrase();
  const phrase = await findPhrase();

  await userEvent.hover(phrase);

  await expect
    .element(page.getByRole("tooltip"))
    .toHaveTextContent("Step 03 · Onboarding");
});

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

test("a span without evidence renders as plain text, not a phrase button", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SummaryText
          failedFlowIds={[]}
          flows={[]}
          logs={[]}
          manifest={[]}
          runId="run_1"
          spans={[{ text: "Done." }]}
          summary="Done."
          systemId="payments"
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await expect.element(page.getByText("Done.")).toBeVisible();
  expect(document.querySelector(".evidence-phrase")).toBeNull();
});
