import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReportDeleteConfirmation } from "./ReportDeleteConfirmation";

const meta = {
  title: "Components/WorkspaceReportForm/ReportDeleteConfirmation",
  component: ReportDeleteConfirmation,
} satisfies Meta<typeof ReportDeleteConfirmation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    error: null,
    isPending: false,
    name: "Release readiness",
    onCancel: () => {},
    onConfirm: () => {},
  },
};

export const Failed: Story = {
  args: {
    ...Default.args,
    error: "Could not delete the report. Try again.",
  },
};
