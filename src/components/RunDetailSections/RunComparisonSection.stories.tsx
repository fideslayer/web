import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { evidence } from "../../stories/sampleData";
import { RunComparisonSection } from "./RunComparisonSection";
import { RunTimeline } from "./trace/RunTraceSections";

const meta = {
  title: "Components/RunDetailSections/RunComparisonSection",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ComparisonAndTimeline: Story = {
  render: () => (
    <>
      <RunComparisonSection comparison={evidence.comparison} />
      <RunTimeline timeline={evidence.run_timeline} />
    </>
  ),
  parameters: { colorScheme: "light" },
};

export const ComparisonAndTimelineDark: Story = {
  ...ComparisonAndTimeline,
  parameters: { colorScheme: "dark" },
};

export const ComparisonAndTimelineHebrew: Story = {
  ...ComparisonAndTimeline,
  decorators: [
    (Story: () => ReactNode) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};
