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

export const English: Story = {
  args: {
    locale: "en",
    onLocaleChange: () => undefined,
  },
};

export const Spanish: Story = {
  args: {
    locale: "es",
    onLocaleChange: () => undefined,
  },
};

export const Hebrew: Story = {
  args: {
    locale: "he",
    onLocaleChange: () => undefined,
  },
};
