import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { I18nProvider } from "../../../../i18n";

import { FlowRunAction } from "../FlowRunAction";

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

test("retries a failed Flow Run start and clears the recovery alert after success", async () => {
  let attempt = 0;
  const fetchAction = vi.fn(() => {
    attempt += 1;
    if (attempt === 1)
      return Promise.resolve(
        new Response("Registry is unavailable", { status: 503 }),
      );
    return Promise.resolve(Response.json({ id: "run-1" }));
  });
  vi.stubGlobal("fetch", fetchAction);
  renderFlowRunAction();

  await page.getByRole("button", { name: "Start run" }).click();

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Run could not be started");
  await expect
    .element(page.getByRole("button", { name: "Try again" }))
    .toBeEnabled();

  await page.getByRole("button", { name: "Try again" }).click();

  await vi.waitFor(() => {
    expect(fetchAction).toHaveBeenCalledTimes(2);
  });
  await expect
    .poll(() => container?.querySelector('[role="alert"]'))
    .toBeNull();
});

function renderFlowRunAction() {
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient();
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <I18nProvider initialLocale="en">
            <FlowRunAction
              flowId="flow-1"
              systemId="system-1"
              workspaceName={undefined}
            />
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </MantineProvider>,
  );
}
