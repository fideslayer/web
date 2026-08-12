import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

const meta = {
  title: "Components/WorkspaceSwitcher",
  component: WorkspaceSwitcher,
  args: {
    isLoading: false,
    label: "Workspace",
    onSelect: () => {},
    selectedWorkspaceId: "private-ofek",
    workspaces: [
      { id: "private-ofek", name: "Ofek's private workspace" },
      { id: "shared-release", name: "Release team" },
    ],
  },
} satisfies Meta<typeof WorkspaceSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SelectedWorkspace: Story = {};

export const Loading: Story = {
  args: { isLoading: true },
};

export const Empty: Story = {
  args: { selectedWorkspaceId: null, workspaces: [] },
};
