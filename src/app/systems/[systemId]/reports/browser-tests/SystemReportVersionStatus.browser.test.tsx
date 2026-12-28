import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { I18nProvider } from "../../../../../i18n";

import { SystemReportVersionStatus } from "../SystemReportVersionStatus";

let container: HTMLDivElement | undefined;
let queryClient: QueryClient | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  queryClient?.clear();
  vi.unstubAllGlobals();
  container = undefined;
  queryClient = undefined;
  root = undefined;
});

test("recovers unavailable System Report version metadata", async () => {
  const fetchVersions = vi
    .fn()
    .mockRejectedValueOnce(new Error("Registry is unavailable"))
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          {
            created_at: "2026-09-14T00:00:00.000Z",
            id: "version-2",
            version: 2,
          },
        ]),
      ),
    );
  vi.stubGlobal("fetch", fetchVersions);
  renderVersionStatus();

  const alert = page.getByRole("alert", {
    name: "Version history could not be loaded",
  });
  await expect
    .element(alert)
    .toHaveTextContent("The version history is unavailable right now.");
  await page.getByRole("button", { name: "Try again" }).click();

  await vi.waitFor(() => {
    expect(fetchVersions).toHaveBeenCalledTimes(2);
  });
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
  await expect.element(page.getByText("Version 2")).toBeVisible();
});

function renderVersionStatus() {
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <SystemReportVersionStatus reportId="report-1" />
        </I18nProvider>
      </QueryClientProvider>
    </MantineProvider>,
  );
}
