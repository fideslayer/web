import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { PromptPreview } from "./PromptPreview";

const meta = {
  title: "Components/PromptPreview",
  component: PromptPreview,
  parameters: { colorScheme: "light" },
  args: {
    goal: "Your AI agent runs the matching FidesLayer flows on PR #718 @ a1b2c3d and submits the result, so this check can turn green.",
    prompt:
      "Agent: pick the matching flows with list_flows and get_flow on the FidesLayer MCP server, create a run with create_run_for_flow, run it, and submit it with submit_run_result.",
    promptLabel: "Prompt",
    hint: "Click to copy",
    target: "repository fideslayer/web · pr_number 718 · head_sha a1b2c3d",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "26.6875rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PromptPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    promptLabel: "הנחיה",
    hint: "יש ללחוץ כדי להעתיק",
    goal: "סוכן ה-AI מריץ את זרימות FidesLayer התואמות על PR #718 ושולח את התוצאה, כדי שהבדיקה תוכל להפוך לירוקה.",
  },
  parameters: { locale: "he" },
  render: (args) => (
    <I18nProvider initialLocale="he">
      <div dir="rtl">
        <PromptPreview {...args} />
      </div>
    </I18nProvider>
  ),
};
