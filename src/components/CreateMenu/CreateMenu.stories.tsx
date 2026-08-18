import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { CreateMenu } from "./CreateMenu";
import type { WorkspaceTransferFile } from "../../workspaceTransfer";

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

const transferArgs = {
  exportWorkspace: () => emptyWorkspaceTransfer,
  importWorkspace: async (_snapshot: WorkspaceTransferFile) => {},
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
