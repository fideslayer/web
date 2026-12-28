import { ActionIcon, Button } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";

// One row per button style the app uses. Bordered styles keep a rule frame; text-only styles show none.
function ButtonSamples() {
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <button type="button">Primary button</button>
      <button type="button" className="secondary">
        Secondary button
      </button>
      <Button variant="subtle">Subtle text button</Button>
      <ActionIcon variant="subtle" aria-label="Icon button">
        ✕
      </ActionIcon>
      <button type="button" className="disclosure-trigger">
        Disclosure trigger
      </button>
      <button type="button" className="link-button">
        Link button
      </button>
      <button type="button" className="run-item">
        Run item button
      </button>
    </div>
  );
}

const meta = {
  title: "Components/ButtonScope",
  component: ButtonSamples,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof ButtonSamples>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the labels to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Hebrew: Story = {
  decorators: [hebrew],
};
