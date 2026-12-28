import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import { validations } from "../../stories/sampleData";
import { ReleaseRunProgress } from "./ReleaseRunProgress";
import "./styles/release-review.css";

const meta = {
  title: "Components/ReleaseRunProgress",
  component: ReleaseRunProgress,
  parameters: { colorScheme: "light" },
  args: {
    validation: validations[0],
    rows: [
      { flowName: "Sign-in", runId: "run-done", status: "done" },
      { flowName: "Export", runId: "run-running", status: "running" },
      { flowName: "Billing", runId: "run-blocked", status: "blocked" },
    ],
  },
} satisfies Meta<typeof ReleaseRunProgress>;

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
  decorators: [hebrew],
};
