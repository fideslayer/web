import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkspaceReportForm } from "./WorkspaceReportForm";

const meta = {
  title: "Components/WorkspaceReportForm",
  component: WorkspaceReportForm,
} satisfies Meta<typeof WorkspaceReportForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = { args: { onSave: async () => {} } };

export const Edit: Story = {
  args: {
    initialReport: {
      id: "report-release-readiness",
      workspace_id: "workspace-guidde",
      name: "Release readiness",
      description: "Questions to fill before approving a release.",
      template: {
        blocks: [
          {
            id: "checkout",
            type: "question",
            title: "Checkout",
            prompt: "Is checkout ready?",
            answer_type: "boolean",
            required: true,
          },
        ],
      },
      created_at: "2026-08-08T00:00:00Z",
      updated_at: "2026-08-08T00:00:00Z",
    },
    onSave: async () => {},
  },
};
