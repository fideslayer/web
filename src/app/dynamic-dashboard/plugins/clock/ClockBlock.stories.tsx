import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "@mantine/core";
import { ClockBlock } from "./ClockBlock";
import "./dashboard-clock.css";

// The existing screenshot harness fixes Date at 2026-01-01T10:00:00Z.
// Explicit zones keep these isolated fixtures independent of the viewer's zone.
// The real ClockBlock still owns its normal one-second timer.
const meta = {
  title: "Dashboard/Plugins/Clock",
  component: ClockBlock,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <Paper withBorder p="lg" w={320}>
        <Story />
      </Paper>
    ),
  ],
} satisfies Meta<typeof ClockBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Utc: Story = { args: { timeZone: "UTC" } };
export const NewYork: Story = { args: { timeZone: "America/New_York" } };
export const LongTimezone: Story = {
  args: { timeZone: "America/Argentina/Buenos_Aires" },
};
