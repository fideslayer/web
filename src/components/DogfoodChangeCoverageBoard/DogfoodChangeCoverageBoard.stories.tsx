import type { Meta, StoryObj } from "@storybook/react-vite";
import { flows, runs } from "../../stories/mockData";
import type { Flow, Run } from "../../api";
import { DogfoodChangeCoverageBoard } from "./DogfoodChangeCoverageBoard";

const meta = {
  title: "Components/DogfoodChangeCoverageBoard",
  component: DogfoodChangeCoverageBoard,
} satisfies Meta<typeof DogfoodChangeCoverageBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

const missingEnvironmentFlow: Flow = {
  ...flows[0],
  id: "flow-missing-env",
  name: "Billing preview",
  target_url: "",
};

const staleFlow: Flow = {
  ...flows[1],
  id: "flow-stale",
  name: "Dashboard refresh",
  created_at: "2026-07-26T11:00:00Z",
};

const staleRun: Run = {
  ...runs[1],
  id: "run-stale",
  flow_id: staleFlow.id,
  review_decision: null,
  review_note: null,
  reviewed_at: null,
};

export const MixedCoverage: Story = {
  args: {
    flows: [...flows, missingEnvironmentFlow, staleFlow],
    runs: [...runs, staleRun],
    onOpenRun: () => undefined,
    onStartRun: () => undefined,
  },
};

export const LightMixedCoverage: Story = {
  decorators: [
    (Story) => {
      document.documentElement.dataset.theme = "light";
      return <Story />;
    },
  ],
  args: MixedCoverage.args,
};

export const NoChangesConfigured: Story = {
  args: {
    flows: [],
    runs: [],
    onOpenRun: () => undefined,
    onStartRun: () => undefined,
  },
};

export const NeedsRun: Story = {
  args: {
    flows: [flows[0]],
    runs: [],
    onOpenRun: () => undefined,
    onStartRun: () => undefined,
  },
};
