import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { flows } from "../../../stories/sampleData";
import { partialEvidence } from "../../../stories/partialEvidence";
import { ReportSurface } from "../ReportSurface";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("prevents duplicate manual retries while the retry is pending", async () => {
  const retry = vi.fn();
  renderReportSurface(retry);

  const rerun = manualRerunButton();
  await rerun.click();

  expect(retry).toHaveBeenCalledOnce();
  await expect.element(rerun).toBeDisabled();
  expect(retry).toHaveBeenCalledOnce();
});

test("keeps manual retry available after showing a retry failure", async () => {
  const retry = vi.fn();
  renderManualRetryRecovery(retry);

  const rerun = manualRerunButton();
  await rerun.click();
  await expect
    .element(page.getByText("Registry is unavailable", { exact: true }))
    .toBeVisible();
  await expect.element(rerun).toBeEnabled();

  await rerun.click();
  expect(retry).toHaveBeenCalledTimes(2);
  await expect
    .poll(() => container?.textContent)
    .not.toContain("Registry is unavailable");
});

function manualRerunButton() {
  return page.getByRole("button").filter({ hasText: "Re-run manually" });
}

function renderReportSurface(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ManualRetryHarness onRetry={onRetry} />
      </I18nProvider>
    </MantineProvider>,
  );
}

function ManualRetryHarness({ onRetry }: { onRetry: () => void }) {
  const [retrying, setRetrying] = useState(false);

  return (
    <ReportSurface
      error={null}
      evidence={partialEvidence}
      flow={flows[0]}
      note=""
      onDecide={() => undefined}
      onRetry={() => {
        setRetrying(true);
        onRetry();
      }}
      retryError={null}
      retrying={retrying}
      setNote={() => undefined}
    />
  );
}

function ManualRetryRecoveryHarness({ onRetry }: { onRetry: () => void }) {
  const [attempts, setAttempts] = useState(0);
  const [retryError, setRetryError] = useState<string | null>(null);

  return (
    <ReportSurface
      error={null}
      evidence={partialEvidence}
      flow={flows[0]}
      note=""
      onDecide={() => undefined}
      onRetry={() => {
        const nextAttempt = attempts + 1;
        setAttempts(nextAttempt);
        setRetryError(nextAttempt === 1 ? "Registry is unavailable" : null);
        onRetry();
      }}
      retryError={retryError}
      retrying={false}
      setNote={() => undefined}
    />
  );
}

function renderManualRetryRecovery(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ManualRetryRecoveryHarness onRetry={onRetry} />
      </I18nProvider>
    </MantineProvider>,
  );
}
