import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlowForm } from "./FlowForm";

const meta = {
  title: "Components/FlowForm",
  component: FlowForm,
} satisfies Meta<typeof FlowForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    onCreated: () => undefined,
  },
};
