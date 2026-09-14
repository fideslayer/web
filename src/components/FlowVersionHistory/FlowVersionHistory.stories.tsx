import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlowVersionHistory } from "../../app/flows/[flowId]/FlowVersionHistory";

const meta = {
  title: "Pages/Flows/FlowVersionHistory",
  component: FlowVersionHistory,
} satisfies Meta<typeof FlowVersionHistory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unavailable: Story = {
  args: {
    error: new Error("Registry request failed"),
    isLoading: false,
    onRetry: () => undefined,
    versions: [],
  },
};
