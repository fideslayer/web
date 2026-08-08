import type { Meta, StoryObj } from "@storybook/react-vite";
import { FlowForm } from "./FlowForm";

const meta = {
  title: "Components/FlowForm",
  component: FlowForm,
} satisfies Meta<typeof FlowForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    onCreated: () => undefined,
    selectedSystemId: "Storefront",
    systemRecords: [
      { id: "Storefront", name: "Storefront" },
      { id: "Help center", name: "Help center" },
    ],
  },
};

export const NoSystems: Story = {
  args: {
    onCreated: () => undefined,
    systemRecords: [],
  },
};
