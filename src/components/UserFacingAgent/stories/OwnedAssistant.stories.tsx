import type { Meta, StoryObj } from "@storybook/react-vite";
import { OwnedAssistantFixture } from "../owned-assistant/OwnedAssistantFixture";

const meta = {
  title: "Agent/OwnedAssistant",
  component: OwnedAssistantFixture,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof OwnedAssistantFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OwnedAssistantSidebar: Story = {};
export const OwnedAssistantPage: Story = { args: { page: true } };

export const WriteApprovalSidebar: Story = { args: { write: true } };
export const WriteApprovalPage: Story = { args: { write: true, page: true } };

export const OwnedAssistantSidebarLight: Story = {
  parameters: { colorScheme: "light" },
};
export const OwnedAssistantPageLight: Story = {
  args: { page: true },
  parameters: { colorScheme: "light" },
};
export const OwnedAssistantDashboard: Story = { args: { dashboard: true } };
export const OwnedAssistantDashboardLight: Story = {
  args: { dashboard: true },
  parameters: { colorScheme: "light" },
};
export const OwnedAssistantEmpty: Story = { args: { empty: true } };
