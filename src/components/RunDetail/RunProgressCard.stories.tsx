import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import {
  runningEvidence,
  runningEvidenceHebrew,
} from "../../stories/run-evidence/runningEvidence";
import { RunProgressCard } from "./RunProgressCard";

const meta = {
  title: "Components/RunProgressCard",
  component: RunProgressCard,
  parameters: { colorScheme: "light" },
  args: { evidence: runningEvidence },
} satisfies Meta<typeof RunProgressCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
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

export const Hebrew: Story = {
  args: { evidence: runningEvidenceHebrew },
  decorators: [hebrew],
};
