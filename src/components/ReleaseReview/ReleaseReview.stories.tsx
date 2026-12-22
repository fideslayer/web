import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { flows, validations, runs } from "../../stories/sampleData";
import { ReleaseReview } from "./ReleaseReview";

const meta = {
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  title: "Components/ReleaseReview",
  component: ReleaseReview,
  parameters: { colorScheme: "light" },
} satisfies Meta<typeof ReleaseReview>;

export default meta;
type Story = StoryObj<typeof meta>;

const reportReadyArgs = {
  flows,
  validations,
  runs: runs.map((run) =>
    run.id === "run-running"
      ? { ...run, status: "done" as const, confidence: 0.82 }
      : run,
  ),
};

export const ReportReady: Story = {
  args: reportReadyArgs,
};

export const RunningGroupedCheck: Story = {
  args: {
    flows,
    validations,
    runs,
  },
};

export const ReportReadyDark: Story = {
  args: reportReadyArgs,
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

export const ReportReadyHebrew: Story = {
  args: reportReadyArgs,
  decorators: [hebrew],
};
