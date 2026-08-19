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
