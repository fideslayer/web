import type { Meta, StoryObj } from "@storybook/react-vite";
import { flows, runs } from "../../stories/sampleData";
import { ReleaseReview } from "./ReleaseReview";

const meta = {
  title: "Components/ReleaseReview",
  component: ReleaseReview,
} satisfies Meta<typeof ReleaseReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadyForDecision: Story = {
  args: {
    flows,
    runs: runs.map((run) => run.id === "run-running" ? { ...run, status: "done", confidence: 0.82 } : run),
  },
};

export const OpenQuestionCards: Story = {
  args: {
    flows,
    runs,
  },
};
