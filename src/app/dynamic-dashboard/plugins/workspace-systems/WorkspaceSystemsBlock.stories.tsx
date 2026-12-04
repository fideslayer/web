import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "@mantine/core";
import { WorkspaceSystemsBlock } from "./WorkspaceSystemsBlock";

// Labeled fixtures only: production data comes from the authorized systems API.
const fixtureSystems = [
  { id: "fixture-orders", name: "Fixture · Orders" },
  { id: "fixture-billing", name: "Fixture · Billing" },
  { id: "fixture-support", name: "Fixture · Support" },
];
const meta = {
  title: "Dashboard/Plugins/WorkspaceSystems",
  component: WorkspaceSystemsBlock,
  parameters: { layout: "centered" },
  args: {
    status: "success",
    systems: fixtureSystems,
    selectedSystemId: null,
    onSelect: () => {},
    onClear: () => {},
    onRetry: () => {},
  },
  decorators: [
    (Story) => (
      <Paper withBorder p="lg" w={320}>
        <Story />
      </Paper>
    ),
  ],
} satisfies Meta<typeof WorkspaceSystemsBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoSelection: Story = {};
export const SelectedSystem: Story = {
  args: { selectedSystemId: "fixture-billing" },
};
export const Loading: Story = { args: { status: "loading", systems: [] } };
export const LoadError: Story = { args: { status: "error", systems: [] } };
export const Empty: Story = { args: { systems: [] } };
