import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import { SystemRunModelMap } from "./SystemRunModelMap";

const meta = {
  title: "Components/SystemRunModel",
  component: SystemRunModelMap,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SystemRunModelMap>;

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
  parameters: { colorScheme: "light" },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  parameters: { colorScheme: "light" },
  decorators: [hebrew],
};
