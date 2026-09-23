import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "@mantine/core";
import { QuickActionsBlock } from "./QuickActionsBlock";

const meta = {
  title: "Dashboard/Plugins/QuickActions",
  component: QuickActionsBlock,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <Paper withBorder p="lg" w={320}>
        <Story />
      </Paper>
    ),
  ],
} satisfies Meta<typeof QuickActionsBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FourActions: Story = { args: { onAction: () => {} } };
