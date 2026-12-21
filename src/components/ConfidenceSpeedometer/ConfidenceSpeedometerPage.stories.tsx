import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { ConfidenceSpeedometerPage } from "./ConfidenceSpeedometerPage";

const meta = {
  title: "Components/ConfidenceSpeedometer",
  component: ConfidenceSpeedometerPage,
} satisfies Meta<typeof ConfidenceSpeedometerPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadyLane: Story = {};

// Dial and band stories: the gauge needle, hub, score and band rows in light, dark and Hebrew.
export const DialLight: Story = {
  parameters: { colorScheme: "light" },
};

export const DialDark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const DialHebrew: Story = {
  decorators: [hebrew],
};
