import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FlowInstructionsField } from "./FlowInstructionsField";

const meta = {
  title: "Components/FlowInstructionsField",
  component: FlowInstructionsField,
  render: (args) => <Editable {...args} />,
} satisfies Meta<typeof FlowInstructionsField>;
export default meta;
type Story = StoryObj<typeof meta>;

function Editable(props: React.ComponentProps<typeof FlowInstructionsField>) {
  const [value, setValue] = useState(props.value);
  return <FlowInstructionsField {...props} value={value} onChange={setValue} />;
}

export const BudgetTwenty: Story = {
  args: { value: "Check the result.\n".repeat(19), onChange: () => undefined },
};
export const BudgetExceeded: Story = {
  args: {
    value: "Check the result.\n".repeat(20),
    onChange: () => undefined,
    error:
      "Instructions exceed 20 visible lines. Keep one behavior and one outcome; reference reusable Flows with /. Your draft has been kept.",
  },
};
export const BudgetRtl: Story = {
  args: {
    value: "ודאו שהפעולה הצליחה.\n\n/בדיקהחוזרת",
    onChange: () => undefined,
  },
};
