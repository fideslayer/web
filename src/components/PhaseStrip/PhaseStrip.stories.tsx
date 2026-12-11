import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhaseStrip } from "./PhaseStrip";

const phases = [
  { phase: "queued", label: "Queued", state: "complete" },
  { phase: "starting_agent", label: "Starting agent", state: "complete" },
  { phase: "running_checks", label: "Running checks", state: "active" },
  {
    phase: "collecting_evidence",
    label: "Collecting evidence",
    state: "pending",
  },
  { phase: "report_ready", label: "Report ready", state: "pending" },
  { phase: "complete", label: "Complete", state: "pending" },
] as const;

const meta = {
  title: "Components/PhaseStrip",
  component: PhaseStrip,
  parameters: { colorScheme: "light" },
  args: { label: "Run progress", phases: [...phases] },
  decorators: [
    (Story) => (
      <div style={{ width: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhaseStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RunningChecks: Story = {};

// Figma 83:242: the run reached a terminal status, so every phase is done.
export const Complete: Story = {
  args: { phases: phases.map((item) => ({ ...item, state: "complete" })) },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    label: "התקדמות ההרצה",
    phases: [
      { phase: "queued", label: "בתור", state: "complete" },
      { phase: "starting_agent", label: "הפעלת הסוכן", state: "complete" },
      { phase: "running_checks", label: "הרצת בדיקות", state: "active" },
      { phase: "collecting_evidence", label: "איסוף ראיות", state: "pending" },
      { phase: "report_ready", label: "הדוח מוכן", state: "pending" },
      { phase: "complete", label: "הושלמה", state: "pending" },
    ],
  },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
