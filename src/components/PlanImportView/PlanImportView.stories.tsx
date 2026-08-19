import type { Meta, StoryObj } from "@storybook/react-vite";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";
import { PlanImportView } from "./PlanImportView";

const plan: WorkspaceImportPlan = {
  planId: "plan-preview",
  systems: [
    { name: "Storefront", status: "existing" },
    { name: "Back office", status: "add" },
  ],
  flows: [
    { name: "Checkout", status: "add", systemName: "Storefront" },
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
  summary: { additions: 5, blockers: 1, updates: 1 },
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
    onApprove: async () => {},
    onDeny: async () => {},
    onResolved: () => {},
  },
};

export const ReadyToApply: Story = {
  args: {
    ...ChangesWithConflict.args,
    plan: {
      ...plan,
      environments: plan.environments.slice(0, 2),
      summary: { ...plan.summary, blockers: 0 },
    },
  },
};
