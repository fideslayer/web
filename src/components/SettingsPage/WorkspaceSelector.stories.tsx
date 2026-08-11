import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceSelector } from "./WorkspaceSelector";

const meta = {
  title: "Components/WorkspaceSelector",
  component: WorkspaceSelector,
  args: {
    disabled: false,
    dropdownOpened: true,
    label: "Workspace",
    onChange: () => undefined,
    value: "workspace-engineering",
    workspaceIds: ["workspace-engineering", "workspace-marketing"],
  },
} satisfies Meta<typeof WorkspaceSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClaimDerivedChoices: Story = {};
