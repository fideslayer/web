import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { WorkspaceContextProvider } from "../../../auth/workspace-context";
import { FlowSystemStep } from "./FlowSystemStep";

const meta = {
  title: "Components/FlowSystemStep",
  component: FlowSystemStep,
  decorators: [
    (Story) => (
      <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </WorkspaceContextProvider>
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

export const SystemScope: Story = {
  args: {
    selectedSystemId: "checkout",
    systemRecords: [
      { id: "checkout", name: "Checkout" },
      { id: "support", name: "Support" },
    ],
  },
};

export const SystemRequired: Story = {
  args: {
    systemRecords: [],
  },
};
