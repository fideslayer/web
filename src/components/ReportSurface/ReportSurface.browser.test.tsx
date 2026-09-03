import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { flows } from "../../stories/sampleData";
import { partialEvidence } from "../../stories/partialEvidence";
import { ReportSurface } from "./ReportSurface";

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

  const rerun = page.getByRole("button").filter({ hasText: "Re-run manually" });
  await rerun.click();

  expect(retry).toHaveBeenCalledOnce();
  await expect.element(rerun).toBeDisabled();
  expect(retry).toHaveBeenCalledOnce();
});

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
