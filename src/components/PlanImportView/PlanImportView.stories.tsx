import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";
import { PlanImportView } from "./PlanImportView";

const plan: WorkspaceImportPlan = {
  planId: "plan-preview",
  systems: [
    { name: "Storefront", status: "existing" },
    { name: "Back office", status: "add" },
  ],
  flows: [
    {
      name: "Checkout",
      status: "update",
      systemName: "Storefront",
      instructions: "Complete checkout and verify the receipt.",
    },
    { name: "Returns", status: "add", systemName: "Storefront" },
    { name: "Issue refund", status: "add", systemName: "Back office" },
  ],
  environments: [
    { key: "staging", status: "update", systemName: "Storefront" },
    { key: "preview", status: "add", systemName: "Storefront" },
    {
      currentSystemName: "Storefront",
      key: "shared",
      status: "conflict",
      systemName: "Back office",
    },
  ],
  summary: { additions: 4, blockers: 1, updates: 2, unchanged: 1 },
};

const meta = {
  title: "Components/PlanImportView",
  component: PlanImportView,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PlanImportView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChangesWithConflict: Story = {
  args: {
    opened: true,
    plan,
    targetWorkspaceName: "Release workspace",
    onApprove: async () => ({
      status: "applied",
      result: {
        workspace_id: "workspace-release",
        systems: [{ id: "storefront", name: "Storefront" }],
      },
    }),
    onDeny: async () => {},
    onResolved: () => {},
  },
};

export const FlowBudgetWarnings: Story = {
  args: {
    ...ChangesWithConflict.args,
    plan: {
      ...plan,
      environments: plan.environments.slice(0, 2),
      summary: { ...plan.summary, blockers: 0 },
      warnings: [
        {
          code: "flow_instructions_budget",
          system: "Storefront",
          flow: "Checkout",
          rows: 25,
          limit: 20,
          message: "Split this Flow so each Flow has one behavior.",
        },
      ],
    },
  },
};

export const ReadyToApply: Story = {
  parameters: { colorScheme: "light" },
  args: {
    ...ChangesWithConflict.args,
    plan: {
      ...plan,
      environments: plan.environments.slice(0, 2),
      summary: { ...plan.summary, blockers: 0 },
    },
  },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const ReadyToApplyHebrew: Story = {
  args: ReadyToApply.args,
  parameters: { colorScheme: "light" },
  decorators: [hebrew],
};
