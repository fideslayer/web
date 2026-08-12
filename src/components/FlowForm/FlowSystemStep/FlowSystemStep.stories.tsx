import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { FlowSystemStep } from "./FlowSystemStep";

const meta = {
  title: "Components/FlowSystemStep",
  component: FlowSystemStep,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof FlowSystemStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SystemSelection: Story = {
  args: {
    selectedSystemId: "storefront",
    systemRecords: [
      { id: "storefront", name: "Storefront" },
      { id: "help-center", name: "Help center" },
    ],
  },
};

export const SystemRequired: Story = {
  args: {
    systemRecords: [],
  },
};
