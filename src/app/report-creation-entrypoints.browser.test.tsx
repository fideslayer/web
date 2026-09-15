import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../i18n";
import { NavbarControls } from "./NavbarControls";
import { SystemReportCreationAction } from "./systems/[systemId]/reports/SystemReportCreationAction";
import { SystemReportEmptyState } from "./systems/[systemId]/reports/SystemReportEmptyState";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
});

test.each([
  [
    "/workspaces/route-workspace/systems/payments/reports",
    "/workspaces/:workspaceId/systems/:systemId/reports",
  ],
  [
    "/workspace/route-team/systems/payments/reports",
    "/workspace/:workspaceName/systems/:systemId/reports",
  ],
])(
  "navbar and catalog retain canonical scope from %s",
  async (entry, pattern) => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    root.render(
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <MemoryRouter initialEntries={[entry]}>
            <Routes>
              <Route
                path={pattern}
                element={
                  <>
                    <NavbarControls
                      activeSystemId="other-system"
                      selectedWorkspaceId="other-workspace"
                      workspaces={[
                        { id: "other-workspace", name: "Other" },
                        { id: "route-workspace", name: "Route Team" },
                      ]}
                      isLoading={false}
                      setSelectedWorkspaceId={() => undefined}
                      setSelectedSystemId={() => undefined}
                      exportWorkspace={async () => ({})}
                      decideWorkspaceImport={async () => ({})}
                      planWorkspaceImport={async () => {
                        throw new Error("Not used in this test");
                      }}
                    />
                    <SystemReportCreationAction
                      workspaceId="route-workspace"
                      systemId="payments"
                    />
                    <SystemReportEmptyState
                      workspaceId="route-workspace"
                      systemId="payments"
                      newFlowPath={null}
                    />
                  </>
                }
              />
            </Routes>
          </MemoryRouter>
        </I18nProvider>
      </MantineProvider>,
    );
    const expected = "/workspaces/route-workspace/systems/payments/reports/new";
    await expect
      .element(
        page.getByRole("link", { name: "Create report", exact: true }).nth(0),
      )
      .toHaveAttribute("href", expected);
    await expect
      .element(
        page.getByRole("link", { name: "Create report", exact: true }).nth(1),
      )
      .toHaveAttribute("href", expected);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect
      .element(page.getByRole("menuitem", { name: "Create Report" }))
      .toHaveAttribute("href", expected);
  },
);
