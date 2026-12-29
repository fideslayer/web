import type { Meta, StoryObj } from "@storybook/react-vite";
import { demoRows } from "../../../../../../../../stories/run-artifacts/demoRows";
import { FlowEvidence } from "./FlowEvidence";

const meta = {
  title: "Flows/FlowEvidence",
  component: FlowEvidence,
  args: {
    stepNumber: 1,
    failed: false,
    evidence: ["The button stayed visible."],
    artifacts: { rows: demoRows },
  },
} satisfies Meta<typeof FlowEvidence>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 1200 }}>
        <Story />
      </div>
    ),
  ],
};

// The flow page artifact list at 390px, the width of a phone.
export const Phone: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 390 }}>
        <Story />
      </div>
    ),
  ],
};
