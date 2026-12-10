import type { Meta, StoryObj } from "@storybook/react-vite";
import { RunVerdictRunning } from "./RunVerdictRunning";

const meta = {
  title: "Components/RunVerdictRunning",
  component: RunVerdictRunning,
  args: {
    runId: "run_8f3a21",
    executionTarget: "local_agent",
    environmentKey: "staging",
    startedAt: "2026-12-10T09:14:02Z",
    elapsedLabel: "1m 12s",
    latestStep: { label: "Open Systems list", detail: "click" },
    result: null,
    traceStatus: "recording",
    consoleErrors: 0,
    steps: [
      {
        label: "Login",
        detail: "done in 58s",
        state: "complete",
        durationLabel: "0:58",
      },
      {
        label: "Systems list",
        detail: "running, step 2 of 5",
        state: "active",
        durationLabel: "0:14",
      },
      { label: "Sign out", detail: "pending", state: "pending" },
    ],
    logLines: [
      "09:14:03 agent connected",
      "09:14:20 login flow started",
      "09:14:58 login done 58s",
      "09:15:02 systems list step 1/5 ok",
      "09:15:40 open Systems list (running)",
    ],
    usage: { tool_calls: 37, tokens: 48200 },
  },
} satisfies Meta<typeof RunVerdictRunning>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Deep: Story = {};

export const Hebrew: Story = {
  args: {
    latestStep: { label: "רשימת המערכות", detail: "לחיצה" },
    steps: [
      {
        label: "כניסה",
        detail: "הושלמה תוך 58 שניות",
        state: "complete",
        durationLabel: "0:58",
      },
      {
        label: "רשימת המערכות",
        detail: "פועל, שלב 2 מתוך 5",
        state: "active",
        durationLabel: "0:14",
      },
    ],
  },
  parameters: { locale: "he" },
};

export const WithoutUsage: Story = { args: { usage: null } };
