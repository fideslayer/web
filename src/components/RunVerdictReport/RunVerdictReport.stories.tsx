import type { Meta, StoryObj } from "@storybook/react-vite";
import { RunVerdictReport } from "./RunVerdictReport";

const meta = {
  title: "Components/RunVerdictReport",
  component: RunVerdictReport,
  args: {
    runId: "run_8f3a21",
    confidence: 0.96,
    durationLabel: "3m 00s",
    agentScore: 0.93,
    agentSummary:
      "Four of five steps passed. The intro banner stayed visible after sign-out.",
    steps: [
      {
        label: "Returning user sign-in",
        detail: "5/5 checks",
        state: "complete",
        durationLabel: "0:58",
      },
      {
        label: "Systems list intro",
        detail: "2/5 checks, banner visible",
        state: "blocked",
        durationLabel: "0:33",
      },
      {
        label: "Dismiss intro banner",
        detail: "Skipped after failure",
        state: "pending",
        durationLabel: null,
      },
    ],
  },
} satisfies Meta<typeof RunVerdictReport>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FailedRun: Story = {};

export const Hebrew: Story = {
  args: {
    agentSummary:
      "ארבעה מתוך חמישה שלבים עברו. הבאנר נשאר מוצג אחרי יציאה מהחשבון.",
    steps: [
      {
        label: "כניסה של משתמש חוזר",
        detail: "5/5 בדיקות",
        state: "complete",
        durationLabel: "0:58",
      },
      {
        label: "הבאנר ברשימת המערכות",
        detail: "2/5 בדיקות, הבאנר מוצג",
        state: "blocked",
        durationLabel: "0:33",
      },
    ],
  },
  parameters: { locale: "he" },
};
