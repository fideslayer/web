import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "@mantine/core";
import { FourActionGrid } from "./FourActionGrid";

const actions = [
  { id: "plan", label: "Plan" },
  { id: "build", label: "Build" },
  { id: "review", label: "Review" },
  { id: "share", label: "Share" },
] as const;

const meta = {
  title: "Dashboard/Plugins/FourActionGrid",
  component: FourActionGrid,
  parameters: { layout: "centered" },
  args: { actions, onAction: () => {} },
  decorators: [
    (Story) => (
      <Paper withBorder h={240} p={0} w={320}>
        <Story />
      </Paper>
    ),
  ],
} satisfies Meta<typeof FourActionGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FourActions: Story = {};
