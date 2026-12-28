import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { WorkspaceReportForm } from "./WorkspaceReportForm";

const meta = {
  title: "Components/WorkspaceReportForm",
  component: WorkspaceReportForm,
} satisfies Meta<typeof WorkspaceReportForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = { args: { onSave: async () => {} } };

export const CreateLight: Story = {
  args: { onSave: async () => {} },
  parameters: { colorScheme: "light" },
};

export const CreateHebrew: Story = {
  args: { onSave: async () => {} },
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};

export const SystemReportWithoutTemplate: Story = {
  args: {
    initialReport: {
      id: "report-empty-template",
      system_id: "system-guidde",
      name: "System report without a template",
      description: null,
      template: null,
      created_at: "2026-08-08T00:00:00Z",
      updated_at: "2026-08-08T00:00:00Z",
    },
    onSave: async () => {},
  },
};

export const Edit: Story = {
  args: {
    initialReport: {
      id: "report-release-readiness",
      system_id: "system-guidde",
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
