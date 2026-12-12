import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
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
} satisfies Meta<typeof ReleaseReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReportReady: Story = {
  args: {
    flows,
    validations,
    runs: runs.map((run) =>
      run.id === "run-running"
        ? { ...run, status: "done", confidence: 0.82 }
        : run,
    ),
  },
};

export const RunningGroupedCheck: Story = {
  args: {
    flows,
    validations,
    runs,
  },
};
