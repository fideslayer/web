import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { FlowGoalStep } from "./FlowGoalStep";

const meta = {
  title: "Components/FlowGoalStep",
  component: FlowGoalStep,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof FlowGoalStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Goal: Story = {
  args: {
    systemId: "storefront",
  },
};
