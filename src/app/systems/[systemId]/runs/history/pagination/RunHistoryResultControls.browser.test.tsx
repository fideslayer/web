import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import type { Flow, Run } from "../../../../../../api";
import { I18nProvider } from "../../../../../../i18n";
import { RunHistoryResultControls } from "./RunHistoryResultControls";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
const originalClipboard = navigator.clipboard;
const originalExecCommand = document.execCommand;
const originalHref = window.location.href;

const flow: Flow = {
  created_at: "2026-08-18T09:00:00Z",
  id: "checkout",
  name: "Checkout",
  report_ids: [],
  instructions: "Validate checkout",
  system_id: "payments",
};

const run: Run = {
  agent_result: null,
  agent_summary: null,
  archived_at: null,
  blocked_bucket: null,
  confidence: null,
  created_at: "2026-08-18T10:00:00Z",
  environment_key: "production",
  execution_target: null,
  finished_at: null,
  flow_id: flow.id,
  id: "run-checkout",
  report: null,
  report_answers: null,
  review_decision: null,
  review_note: null,
  reviewed_at: null,
  status: "done",
};

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: originalClipboard,
  });
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: originalExecCommand,
  });
  window.history.replaceState({}, "", originalHref);
});

test("copies the current Run History URL and announces success", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  window.history.replaceState(
    {},
    "",
    "/systems/payments/runs/history?status=failed&page=2",
  );
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });

  renderRunHistoryResultControls();

  await page.getByRole("button", { name: "Copy link" }).click();

  expect(writeText).toHaveBeenCalledWith(
    `${window.location.origin}/systems/payments/runs/history?status=failed&page=2`,
  );
  await expect
    .element(page.getByText("Link copied to clipboard."))
    .toBeInTheDocument();
});

test("reports an unavailable state when no copy mechanism exists", async () => {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: undefined,
  });
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: undefined,
  });

  renderRunHistoryResultControls();

  await page.getByRole("button", { name: "Copy link" }).click();

  await expect
    .element(
      page.getByText(
        "Copying isn't available in this browser. Copy the address bar URL instead.",
      ),
    )
    .toBeInTheDocument();
});

function renderRunHistoryResultControls() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <RunHistoryResultControls
          flows={[flow]}
          page={1}
          pageCount={1}
          runs={[run]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
