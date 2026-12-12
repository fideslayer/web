import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlowLine } from "./FlowLine";

const meta = {
  title: "Components/FlowLine",
  component: FlowLine,
  parameters: { colorScheme: "light" },
  args: {
    name: "Checkout with a saved card",
    count: "6/6",
    state: "passed",
    stateLabel: "Passed",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "25rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FlowLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Passed: Story = {};

export const Failed: Story = {
  args: { count: "2/6", state: "failed", stateLabel: "Failed" },
};

export const Pending: Story = {
  args: { count: "0/6", state: "pending", stateLabel: "Pending" },
};

export const Dark: Story = {
  args: { count: "2/6", state: "failed", stateLabel: "Failed" },
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { name: "תשלום עם כרטיס שמור", stateLabel: "עבר" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
