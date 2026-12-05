import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemApprovalSettingsCard } from "../../app/systems/[systemId]/settings/SystemApprovalSettingsCard";

const meta = {
  title: "Components/SettingsPage/SystemApprovalSettingsCard",
  component: SystemApprovalSettingsCard,
  args: {
    system: { id: "demo-system", name: "Checkout website" },
  },
} satisfies Meta<typeof SystemApprovalSettingsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HeadCommitDefault: Story = {};

export const PullRequestScope: Story = {
  args: {
    system: {
      id: "demo-system",
      name: "Checkout website",
      approval_scope: "pull_request",
    },
  },
};
