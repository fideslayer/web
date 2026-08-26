import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MarkdownEditor } from "./MarkdownEditor";

const meta = {
  title: "Components/MarkdownEditor",
  component: MarkdownEditor,
} satisfies Meta<typeof MarkdownEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    ariaLabel: "Flow goal",
    minRows: 5,
    placeholder: "Describe the validation goal",
    value:
      "## Checkout validation\n\n- [ ] Run the happy path\n- [ ] Review the evidence",
    onChange: () => {},
  },
  render: () => <MarkdownEditorStory />,
};

function MarkdownEditorStory() {
  const [value, setValue] = useState(
    "## Checkout validation\n\n- [ ] Run the happy path\n- [ ] Review /ot",
  );
  return (
    <MarkdownEditor
      ariaLabel="Flow goal"
      flowReferenceNames={["login-email-otp", "open-system-runs"]}
      minRows={5}
      placeholder="Describe the validation goal"
      value={value}
      onChange={setValue}
    />
  );
}
