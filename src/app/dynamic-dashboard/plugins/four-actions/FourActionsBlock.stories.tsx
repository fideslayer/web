import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "@mantine/core";
import "spatial-plugin-grid/styles.css";
import { FourActionsBlock } from "./FourActionsBlock";

// Labeled fixtures only: production labels are authored by the agent.
const meta = {
  title: "Dashboard/Plugins/FourActions",
  component: FourActionsBlock,
  parameters: { layout: "centered" },
  args: {
    labels: [
      "Fixture · Plan",
      "Fixture · Build",
      "Fixture · Review",
      "Fixture · Ship",
    ],
    onAction: () => {},
  },
  decorators: [
    (Story) => (
      <Paper
        withBorder
        className="spg-root"
        h={240}
        p={0}
        w={320}
        style={{ display: "flex" }}
      >
        <Story />
      </Paper>
    ),
  ],
} satisfies Meta<typeof FourActionsBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const AgentBusy: Story = { args: { disabled: true } };
export const LongLabels: Story = {
  args: {
    labels: [
      "Fixture · Summarize the latest run results",
      "Fixture · Compare with previous run",
      "Fixture · Open failing flows",
      "Fixture · Draft a report",
    ],
  },
};
