import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { PromptPreview } from "../PromptPreview/PromptPreview";
import { AgentPrompt } from "./AgentPrompt";

const preview = (
  <PromptPreview
    hint="Click to copy"
    promptLabel="Prompt"
    goal="Your AI agent runs the matching FidesLayer flows on PR #718 @ a1b2c3d and submits the result."
    prompt="Agent: pick the matching flows with list_flows and get_flow, run them, and submit the result."
    target="repository fideslayer/web · pr_number 718 · head_sha a1b2c3d"
  />
);

const meta = {
  title: "Components/AgentPrompt",
  component: AgentPrompt,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { prompt: "Agent: run the matching FidesLayer flows." },
  decorators: [
    (Story) => (
      <div
        style={{
          // flex-start: a stretched button draws its focus ring around the whole column.
          alignItems: "flex-start",
          display: "flex",
          justifyContent: "flex-end",
          minHeight: "34rem",
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Hover state from Figma 86:32: focus opens the same popover as hover.
export const WithPreview: Story = {
  args: { preview },
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>("button")?.focus();
  },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  parameters: { locale: "he" },
  render: (args) => (
    <I18nProvider initialLocale="he">
      <div dir="rtl">
        <AgentPrompt {...args} />
      </div>
    </I18nProvider>
  ),
};
