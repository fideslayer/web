import type { Meta, StoryObj } from "@storybook/react-vite";
import { MermaidFlowchart } from "./MermaidFlowchart";

const meta = {
  title: "Components/MermaidFlowchart",
  component: MermaidFlowchart,
} satisfies Meta<typeof MermaidFlowchart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Preview: Story = {
  args: {
    source:
      "flowchart LR\n  start[Start] --> review[Review] --> complete[Complete]",
  },
};

export const TopDownSource: Story = {
  args: {
    source:
      "flowchart TD\n  checkout[Open checkout] --> payment[Submit payment] --> confirmation[Order confirmed]",
  },
};

export const Light: Story = {
  args: {
    source:
      "flowchart LR\n  start[Start] --> review[Review] --> complete[Complete]",
  },
  parameters: { colorScheme: "light" },
};

export const Hebrew: Story = {
  args: {
    source:
      "flowchart LR\n  start[Start] --> review[Review] --> complete[Complete]",
  },
  parameters: { colorScheme: "light" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
