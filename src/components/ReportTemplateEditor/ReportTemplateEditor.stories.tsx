import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReportTemplateEditor } from "./ReportTemplateEditor";
import { createReportBlock, type ReportTemplateBlock } from "./reportTemplate";

const defaultBlocks: ReportTemplateBlock[] = [
  {
    ...createReportBlock("section", (key) => key),
    id: "story_summary",
    title: "Validation confidence summary",
    prompt:
      "Summarize what changed, what was tested, and the human review context.",
  },
  {
    ...createReportBlock("question", (key) => key),
    id: "story_question_checkout",
    title: "Checkout works",
    prompt: "Can the reviewer trust the checkout workflow after this change?",
  },
  {
    ...createReportBlock("evidence", (key) => key),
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

export const Default: Story = {
  args: {
    blocks: defaultBlocks,
    onChange: (blocks) => blocks.length,
  },
  render: () => <ReportTemplateEditorStory />,
};

function ReportTemplateEditorStory() {
  const [blocks, setBlocks] = useState<ReportTemplateBlock[]>(defaultBlocks);
  return <ReportTemplateEditor blocks={blocks} onChange={setBlocks} />;
}

export const Hebrew: Story = {
  ...Default,
  name: "Hebrew",
  parameters: { locale: "he" },
};
