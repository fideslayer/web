import type { Meta, StoryObj } from "@storybook/react-vite";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable";

const meta = {
  title: "Components/AgentRuntimeUnavailable",
  component: AgentRuntimeUnavailable,
  args: {
    onReconnect: () => {},
  },
} satisfies Meta<typeof AgentRuntimeUnavailable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unavailable: Story = {};
