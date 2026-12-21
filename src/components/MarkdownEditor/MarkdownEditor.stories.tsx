import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState, type ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { MarkdownEditor } from "./MarkdownEditor";

const meta = {
  title: "Components/MarkdownEditor",
  component: MarkdownEditor,
  parameters: { colorScheme: "light" },
  args: {
    ariaLabel: "Flow goal",
    minRows: 5,
    placeholder: "Describe the validation goal",
    value:
      "## Checkout validation\n\n- [ ] Run the happy path\n- [ ] Review the evidence",
    onChange: () => {},
  },
} satisfies Meta<typeof MarkdownEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

// Focus the first suggestion so the screenshot shows the active row.
function FocusFirstSuggestion({ children }: { children: ReactNode }) {
  useEffect(() => {
    const timer = setTimeout(
      () =>
        document
          .querySelector<HTMLElement>(".markdown-editor-flow-reference")
          ?.focus(),
      200,
    );
    return () => clearTimeout(timer);
  }, []);
  return <>{children}</>;
}

const focusFirst = (Story: () => ReactNode) => (
  <FocusFirstSuggestion>
    <Story />
  </FocusFirstSuggestion>
);

export const Default: Story = {
  decorators: [focusFirst],
  render: () => <MarkdownEditorStory />,
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
  decorators: [focusFirst],
  render: () => <MarkdownEditorStory />,
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Hebrew: Story = {
  decorators: [hebrew, focusFirst],
  render: () => <MarkdownEditorStory initialValue={hebrewValue} />,
};

// 390 px phone width with a 16 px gutter on each side.
const phoneFrame = (Story: () => ReactNode) => (
  <div style={{ width: "24.375rem", padding: "1rem" }}>
    <FocusFirstSuggestion>
      <Story />
    </FocusFirstSuggestion>
  </div>
);

export const Phone: Story = {
  decorators: [phoneFrame],
  render: () => <MarkdownEditorStory />,
};

export const PhoneHebrew: Story = {
  decorators: [hebrew, phoneFrame],
  render: () => <MarkdownEditorStory initialValue={hebrewValue} />,
};

const hebrewValue =
  "## בדיקת תשלום\n\n- [ ] הרץ את המסלול התקין\n- [ ] בדוק את הראיות השמורות\n- [ ] בדוק את /";

function MarkdownEditorStory({
  initialValue = "## Checkout validation\n\n- [ ] Run the happy path\n- [ ] Check the saved evidence\n- [ ] Review the reports\n- [ ] Review /",
}: {
  initialValue?: string;
}) {
  const [value, setValue] = useState(initialValue);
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
