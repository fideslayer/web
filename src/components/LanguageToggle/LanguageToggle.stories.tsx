import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { LanguageToggle } from "./LanguageToggle";

const meta = {
  title: "Components/LanguageToggle",
  component: LanguageToggle,
  decorators: [
    (Story) => (
      <I18nProvider>
        <Story />
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof LanguageToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

const storyOnLocaleChange = (locale: "en" | "es" | "he" | "hi") => locale;

function InteractiveLanguageToggle({
  initialLocale,
}: {
  initialLocale: "en" | "es" | "he" | "hi";
}) {
  const [locale, setLocale] = useState<"en" | "es" | "he" | "hi">(
    initialLocale,
  );
  return <LanguageToggle locale={locale} onLocaleChange={setLocale} />;
}

export const English: Story = {
  args: { locale: "en", onLocaleChange: storyOnLocaleChange },
  render: () => <InteractiveLanguageToggle initialLocale="en" />,
};

export const Spanish: Story = {
  args: { locale: "es", onLocaleChange: storyOnLocaleChange },
  render: () => <InteractiveLanguageToggle initialLocale="es" />,
};

export const Hebrew: Story = {
  args: { locale: "he", onLocaleChange: storyOnLocaleChange },
  render: () => <InteractiveLanguageToggle initialLocale="he" />,
};

export const Hindi: Story = {
  args: { locale: "hi", onLocaleChange: storyOnLocaleChange },
  render: () => (
    <I18nProvider initialLocale="hi">
      <InteractiveLanguageToggle initialLocale="hi" />
    </I18nProvider>
  ),
};

export const Narrow: Story = {
  args: { locale: "en", onLocaleChange: storyOnLocaleChange },
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <InteractiveLanguageToggle initialLocale="en" />
    </div>
  ),
};

export const Dark: Story = {
  args: { locale: "he", onLocaleChange: storyOnLocaleChange },
  parameters: {
    backgrounds: { default: "dark" },
  },
  render: () => <InteractiveLanguageToggle initialLocale="he" />,
};
