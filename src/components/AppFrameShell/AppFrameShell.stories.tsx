import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { AppFrameShell } from "../../next/AppFrameShell";

const meta = {
  title: "Components/AppFrameShell",
  component: AppFrameShell,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof AppFrameShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches to right to left. The shell has no translated text, so only the layout changes.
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
