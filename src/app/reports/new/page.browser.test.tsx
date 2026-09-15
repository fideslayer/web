import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../api";
import { WorkspaceContextProvider } from "../../../auth/workspace-context";
import { I18nProvider } from "../../../i18n";
import { EditReportPage } from "../[reportId]/page";
import { NewReportPage } from "./page";

vi.mock("../../../api", { spy: true });

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const catalog = "/workspaces/route-workspace/systems/payments/reports";

function renderCreation(search = "") {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = createMemoryRouter(
    [
      {
        path: "/workspaces/:workspaceId/systems/:systemId/reports/new",
        element: <NewReportPage />,
      },
      {
        path: "/workspaces/:workspaceId/systems/:systemId/reports/:reportId",
        element: <EditReportPage />,
      },
      {
        path: "/workspaces/:workspaceId/systems/:systemId/reports",
        element: <div />,
      },
    ],
    {
      initialEntries: [`${catalog}/new${search}`],
    },
  );
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={new QueryClient()}>
          <WorkspaceContextProvider
            fallbackWorkspaceIds={["other-workspace", "route-workspace"]}
          >
            <RouterProvider router={router} />
          </WorkspaceContextProvider>
        </QueryClientProvider>
      </I18nProvider>
    </MantineProvider>,
  );
  return router;
}

function cleanup() {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("direct entry and remount retain the route-derived back link without returnTo", async () => {
  renderCreation();
  await expect
    .element(page.getByRole("link", { name: "Back to Reports" }))
    .toHaveAttribute("href", catalog);
  await expect
    .element(page.getByRole("textbox", { name: "Report name", exact: true }))
    .toBeVisible();
  cleanup();
  renderCreation();
  await expect
    .element(page.getByRole("link", { name: "Back to Reports" }))
    .toHaveAttribute("href", catalog);
});

test("creation uses route workspace over selection and ignores conflicting returnTo", async () => {
  const report = {
    id: "report-created",
    name: "Release report",
    description: null,
    template: { blocks: [] },
    workspace_id: "route-workspace",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  vi.mocked(api.createWorkspaceReport).mockResolvedValue(report);
  vi.mocked(api.getWorkspaceReport).mockResolvedValue(report);
  vi.mocked(api.listReportVersions).mockResolvedValue([]);
  vi.mocked(api.listReports).mockResolvedValue([]);
  vi.mocked(api.listFlows).mockResolvedValue([]);
  const router = renderCreation(
    "?returnTo=%2Fworkspaces%2Fother-workspace%2Fsystems%2Fother%2Freports",
  );
  await page
    .getByRole("textbox", { name: "Report name", exact: true })
    .fill("Release report");
  await page.getByRole("button", { name: "Save report", exact: true }).click();
  await expect.element(page.getByRole("status")).toBeVisible();
  expect(api.createWorkspaceReport).toHaveBeenCalledWith(
    "route-workspace",
    expect.objectContaining({ name: "Release report" }),
  );
  await expect
    .element(page.getByRole("link", { name: "View Report" }))
    .toHaveAttribute("href", `${catalog}/report-created`);
  await expect
    .element(page.getByRole("link", { name: "Use in new Flow" }))
    .toHaveAttribute(
      "href",
      "/workspaces/route-workspace/systems/payments/flow/new?report=report-created",
    );
  await page.getByRole("link", { name: "View Report" }).click();
  await expect
    .element(page.getByRole("textbox", { name: "Report name", exact: true }))
    .toHaveValue("Release report");
  expect(api.getWorkspaceReport).toHaveBeenCalledWith(
    "route-workspace",
    "report-created",
  );
  await expect
    .element(page.getByRole("link", { name: "Back to Reports" }))
    .toHaveAttribute("href", catalog);
  await page.getByRole("link", { name: "Back to Reports" }).click();
  expect(router.state.location.pathname).toBe(catalog);
});
