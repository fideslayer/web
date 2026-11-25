import { MantineProvider } from "@mantine/core";
import { MemoryRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";
import { PlanImportView } from "./PlanImportView";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
const plan: WorkspaceImportPlan = {
  planId: "preview",
  valid: true,
  blockers: [],
  systems: [
    { name: "Checkout System", status: "existing" },
    { name: "Accounts System", status: "add" },
  ],
  flows: [
    {
      name: "Pay",
      systemName: "Checkout System",
      instructions: "Complete payment safely.",
      status: "update",
    },
    {
      name: "Sign in",
      systemName: "Accounts System",
      instructions: "Sign in safely.",
      status: "add",
    },
  ],
  environments: [],
  summary: { additions: 2, updates: 1, unchanged: 1, blockers: 0 },
};
const applied = {
  status: "applied",
  result: {
    workspace_id: "workspace",
    systems: [{ id: "system-checkout", name: "Checkout System" }],
  },
};
function render(
  candidate = plan,
  onApprove = vi.fn(async () => applied),
  onResolved = vi.fn(),
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <PlanImportView
            opened
            plan={candidate}
            targetWorkspaceName="Workspace"
            onApprove={onApprove}
            onDeny={async () => {}}
            onResolved={onResolved}
          />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );
  return { onApprove, onResolved };
}
afterEach(() => {
  root?.unmount();
  container?.remove();
});

test("groups by System and keeps instructions collapsed until expanded", async () => {
  render();
  await expect
    .element(
      page.getByRole("heading", { name: "Checkout System", exact: true }),
    )
    .toBeVisible();
  await expect
    .element(
      page.getByRole("heading", { name: "Accounts System", exact: true }),
    )
    .toBeVisible();
  await expect
    .element(page.getByText("Complete payment safely.", { exact: true }))
    .not.toBeVisible();
  await page.getByText("Instructions", { exact: true }).first().click();
  await expect
    .element(page.getByText("Complete payment safely.", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText("Sign in safely.", { exact: true }))
    .not.toBeVisible();
});

test("fails closed on invalid plans even with a zero summary conflict count", async () => {
  const { onApprove } = render({ ...plan, valid: false });
  await expect
    .element(page.getByRole("button", { name: "Approve and apply" }))
    .toBeDisabled();
  expect(onApprove).not.toHaveBeenCalled();
});

test("shows successful destination links without prematurely closing", async () => {
  const { onApprove, onResolved } = render();
  await page.getByRole("button", { name: "Approve and apply" }).click();
  await expect
    .element(page.getByRole("link", { name: "Checkout System" }))
    .toHaveAttribute("href", "/systems/system-checkout");
  expect(onApprove).toHaveBeenCalledOnce();
  expect(onResolved).not.toHaveBeenCalled();
});

test("shows Flow budget warnings and a Too long badge without blocking approval", async () => {
  const { onApprove } = render({
    ...plan,
    warnings: [
      {
        code: "flow_instructions_budget",
        system: "Checkout System",
        flow: "Pay",
        rows: 25,
        limit: 20,
        message: "Split this Flow so each Flow has one behavior.",
      },
    ],
  });
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Checkout System · Pay: 25/20 lines");
  await expect
    .element(page.getByText("Split this Flow so each Flow has one behavior."))
    .toBeVisible();
  await expect
    .element(page.getByText("Too long", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Approve and apply" }))
    .toBeEnabled();
  expect(onApprove).not.toHaveBeenCalled();
});
