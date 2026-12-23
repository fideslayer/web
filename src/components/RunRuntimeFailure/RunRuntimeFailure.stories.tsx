import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { runtimeFailure } from "../../stories/sampleData";
import { RunRuntimeFailure } from "./RunRuntimeFailure";

const meta = {
  title: "Components/RunRuntimeFailure",
  component: RunRuntimeFailure,
} satisfies Meta<typeof RunRuntimeFailure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Failure: Story = {
  args: {
    failure: runtimeFailure,
  },
};

// The preview wraps stories in English; this decorator switches the labels to Hebrew, right to left.
export const FailureHebrew: Story = {
  args: Failure.args,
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

export const HiddenWhenNoFailure: Story = {
  args: {
    failure: null,
  },
};
