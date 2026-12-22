import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { CreateMenu } from "./CreateMenu";
import type { WorkspaceTransferFile } from "../../workspace-transfer-files/workspaceTransfer";
import type { RegistryWorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";

const meta = {
  title: "Components/CreateMenu",
  component: CreateMenu,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            minHeight: 220,
          }}
        >
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof CreateMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const emptyWorkspaceTransfer: WorkspaceTransferFile = {
  format: "fideslayer-workspace",
  version: 2,
  exported_at: new Date(0).toISOString(),
  systems: [],
};

const emptyRegistryPlan: RegistryWorkspaceImportPlan = {
  plan_id: "plan-empty",
  workspace_id: "workspace-development",
  status: "pending",
  valid: true,
  summary: {
    systems_create: 0,
    systems_reuse: 0,
    flows_create: 0,
    environments_create: 0,
    environments_update: 0,
    environments_unchanged: 0,
    conflicts: 0,
  },
  systems: [],
  flows: [],
  environments: [],
  blockers: [],
};

const transferArgs = {
  decideWorkspaceImport: async () => {},
  exportWorkspace: () => emptyWorkspaceTransfer,
  planWorkspaceImport: async () => emptyRegistryPlan,
  targetWorkspaceName: "Development",
};

export const Open: Story = {
  args: {
    ...transferArgs,
    defaultOpened: true,
    newFlowPath: "/workspaces/development/systems/checkout/flow/new",
    newRunPath: "/runs/new",
    newReportPath: "/reports/new",
    newSystemPath: "/systems/new",
  },
};

export const ReportsAvailable: Story = {
  args: {
    ...transferArgs,
    defaultOpened: true,
    newFlowPath: "/workspaces/development/systems/checkout/flow/new",
    newRunPath: "/runs/new",
    newReportPath: "/reports/new",
    newSystemPath: "/systems/new",
  },
};

export const Collapsed: Story = {
  args: {
    ...transferArgs,
    newFlowPath: "/workspaces/development/systems/checkout/flow/new",
    newRunPath: "/runs/new",
    newReportPath: "/reports/new",
    newSystemPath: "/systems/new",
  },
};
