import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { ReportTemplateEditor } from "./ReportTemplateEditor";
import { createReportBlock, type ReportTemplateBlock } from "./reportTemplate";

const defaultBlocks: ReportTemplateBlock[] = [
  {
    ...createReportBlock("section"),
    id: "story_summary",
    title: "Validation confidence summary",
    prompt:
      "Summarize what changed, what was tested, and the human review context.",
  },
  {
    ...createReportBlock("question"),
    id: "story_question_checkout",
    title: "Checkout works",
    prompt: "Can the reviewer trust the checkout workflow after this change?",
  },
  {
    ...createReportBlock("evidence"),
    id: "story_evidence_screenshot",
    title: "Key state screenshot",
    prompt:
      "Attach a screenshot that proves the changed state loaded correctly.",
  },
];

const meta = {
  title: "Components/ReportTemplateEditor",
  component: ReportTemplateEditor,
} satisfies Meta<typeof ReportTemplateEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Default: Story = {
  args: {
    blocks: defaultBlocks,
    onChange: (blocks) => blocks.length,
  },
  render: () => <ReportTemplateEditorStory />,
};

export const Hebrew: Story = {
  parameters: { colorScheme: "light" },
  args: Default.args,
  render: () => <ReportTemplateEditorStory />,
  decorators: [hebrew],
};

function ReportTemplateEditorStory() {
  const [blocks, setBlocks] = useState<ReportTemplateBlock[]>(defaultBlocks);
  return <ReportTemplateEditor blocks={blocks} onChange={setBlocks} />;
}
