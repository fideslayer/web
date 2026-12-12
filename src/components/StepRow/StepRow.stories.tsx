import type { Meta, StoryObj } from "@storybook/react-vite";
import { StepRow } from "./StepRow";

const meta = {
  title: "Components/StepRow",
  component: StepRow,
  parameters: { colorScheme: "light" },
  args: {
    number: "01",
    name: "Open the checkout page",
    duration: "00:12",
    result: "pass",
    resultLabel: "Pass",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "45rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pass: Story = {};

export const Fail: Story = {
  args: { result: "fail", resultLabel: "Fail" },
};

export const Pending: Story = {
  args: { duration: "--:--", result: "pending", resultLabel: "Pending" },
};

export const Dark: Story = {
  args: { result: "fail", resultLabel: "Fail" },
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { name: "פתיחת דף התשלום", resultLabel: "עבר" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
