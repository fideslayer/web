import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import type { RegistryWorkspaceImportPlan } from "../../workspaceImportPlan";
import { CreateMenu } from "./CreateMenu";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

const emptyRegistryPlan: RegistryWorkspaceImportPlan = {
  blockers: [],
  environments: [],
  flows: [],
  plan_id: "plan-create-menu",
  status: "pending",
  summary: {
    conflicts: 0,
    environments_create: 0,
    environments_unchanged: 0,
    environments_update: 0,
    flows_create: 0,
    systems_create: 0,
    systems_reuse: 0,
  },
  systems: [],
  valid: true,
  workspace_id: "workspace-release",
};

async function decideWorkspaceImport() {
  const result = await Promise.resolve({});
  return result;
}

async function planWorkspaceImport() {
  await Promise.resolve();
  return emptyRegistryPlan;
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("opens the create menu and exposes System-aware creation routes", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <CreateMenu
            decideWorkspaceImport={decideWorkspaceImport}
            exportWorkspace={() => ({})}
            newFlowPath="/workspaces/release/systems/checkout/flow/new"
            newReportPath="/release/reports/new?returnTo=%2Fworkspace%2Frelease%2Fsystems%2Fcheckout%2Freports"
            newRunPath="/workspaces/release/runs/new"
            newSystemPath="/workspaces/release/systems/new"
            planWorkspaceImport={planWorkspaceImport}
            targetWorkspaceName="Release"
          />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );

  await page.getByRole("button", { name: "Create" }).click();

  await expect
    .element(page.getByRole("menu", { name: "Create" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("menuitem", { name: "Create System" }))
    .toHaveAttribute("href", "/workspaces/release/systems/new");
  await expect
    .element(page.getByRole("menuitem", { name: "Create Flow" }))
    .toHaveAttribute("href", "/workspaces/release/systems/checkout/flow/new");
  await expect
    .element(page.getByRole("menuitem", { name: "Create Report" }))
    .toHaveAttribute(
      "href",
      "/release/reports/new?returnTo=%2Fworkspace%2Frelease%2Fsystems%2Fcheckout%2Freports",
    );
  await expect
    .element(page.getByRole("menuitem", { name: "Create Run" }))
    .toHaveAttribute("href", "/workspaces/release/runs/new");
});
