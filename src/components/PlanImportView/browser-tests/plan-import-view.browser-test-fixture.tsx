import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, vi } from "vitest";
import "@mantine/core/styles.css";
import "../../../../design-system/build/css/themes.css";
import "../../../styles.css";
import "../../../theme.css";
import { I18nProvider } from "../../../i18n";
import type { WorkspaceImportPlan } from "../../../workspace-import/workspaceImportPlan";
import { FidesThemeProvider } from "../../../ui/FidesThemeProvider";
import { PlanImportView } from "../PlanImportView";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
export const plan: WorkspaceImportPlan = {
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
export function render(
  candidate = plan,
  onApprove = vi.fn(async () => applied),
  onResolved = vi.fn(),
  colorScheme: "light" | "dark" = "light",
) {
  root?.unmount();
  container?.remove();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <FidesThemeProvider forcedColorScheme={colorScheme}>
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
    </FidesThemeProvider>,
  );
  return { onApprove, onResolved };
}
afterEach(() => {
  root?.unmount();
  container?.remove();
});

export async function renderReady(...args: Parameters<typeof render>) {
  const result = render(...args);
  await vi.waitFor(() => {
    expect(document.querySelector(".plan-import-summary")).not.toBeNull();
  });
  return result;
}

export const budgetWarning = {
  code: "flow_instructions_budget",
  system: "Checkout System",
  flow: "Pay",
  rows: 25,
  limit: 20,
  message: "Split this Flow so each Flow has one behavior.",
};
export const warningsTitle = "Flow budget warnings";

export function findLeaf(text: string) {
  const match = Array.from(
    document.querySelectorAll<HTMLElement>("body *"),
  ).find(
    (element) => element.children.length === 0 && element.textContent === text,
  );
  if (!match) throw new Error(`Missing text: ${text}`);
  return match;
}

export function counterBadge() {
  const item = Array.from(
    document.querySelectorAll<HTMLElement>(".plan-import-summary__item"),
  ).find((element) => element.textContent?.endsWith("Warnings"));
  const badge = item?.querySelector<HTMLElement>(".mantine-Badge-root");
  if (!badge) throw new Error("Missing Warnings counter");
  return badge;
}

export function tooLongBadges() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(".mantine-Badge-root"),
  ).filter((badge) => badge.textContent === "Too long");
}
