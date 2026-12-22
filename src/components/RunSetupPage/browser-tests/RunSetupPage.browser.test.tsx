import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { WorkspaceContextProvider } from "../../../auth/workspace-context";
import { I18nProvider } from "../../../i18n";

import { RunSetupPage } from "../RunSetupPage";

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

test("shows the step title and help as English text, not translation keys", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(Response.json([]))),
  );
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <I18nProvider initialLocale="en">
            <WorkspaceContextProvider fallbackWorkspaceIds={["workspace-test"]}>
              <RunSetupPage onStarted={() => Promise.resolve()} />
            </WorkspaceContextProvider>
          </I18nProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </MantineProvider>,
  );

  await expect
    .element(page.getByRole("heading", { name: "What changed?", exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText(/Name the validation, PR, branch/))
    .toBeVisible();
  expect(container.textContent).not.toMatch(/wf\.setup\./i);
});
