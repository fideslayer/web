import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@mantine/core";
import type { ReactNode } from "react";
import { Link, MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../../i18n";
import { flows, runs } from "../../stories/sampleData";
import type { Flow, Run } from "../../api";
import "../ReleaseReview/coverage.css";
import { ChangeCoverageBoard } from "./ChangeCoverageBoard";

const meta = {
  title: "Components/ChangeCoverageBoard",
  component: ChangeCoverageBoard,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ChangeCoverageBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

const missingInstructionsFlow: Flow = {
  ...flows[0],
  id: "flow-missing-env",
  name: "Billing preview",
  instructions: "",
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
    flows: [...flows, missingInstructionsFlow, staleFlow],
    runs: [...runs, staleRun],
    onOpenRun: () => undefined,
    onStartRun: async () => undefined,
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
    onStartRun: async () => undefined,
  },
};

export const NoChangesConfiguredWithAction: Story = {
  args: {
    ...NoChangesConfigured.args,
    emptyAction: (
      <Button
        component={Link}
        to="/workspaces/development/systems/demo-system/flow/new"
      >
        New Flow
      </Button>
    ),
  },
};

export const NeedsRun: Story = {
  args: {
    flows: [flows[0]],
    runs: [],
    onOpenRun: () => undefined,
    onStartRun: async () => undefined,
  },
};

export const RunStartFailure: Story = {
  args: {
    ...NeedsRun.args,
    initialStartFailed: true,
  },
};

export const ReleaseReviewStyleIsolation: Story = {
  args: MixedCoverage.args,
};

// Hebrew, right to left. The screenshot viewport is fixed, so the phone breakpoint is not captured here.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Hebrew: Story = {
  args: MixedCoverage.args,
  decorators: [hebrew],
};
