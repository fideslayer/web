import type { Meta, StoryObj } from "@storybook/react-vite";
import type { FlowReport } from "../../../../../../apiTypes";
import { RunReportView } from "./RunReportView";

const meta = {
  title: "Components/RunReportView",
  component: RunReportView,
  args: {
    systemId: "payments",
    runId: "run_1",
    manifest: [],
    search: "",
    isError: false,
  },
} satisfies Meta<typeof RunReportView>;

export default meta;
type Story = StoryObj<typeof meta>;

function flow(
  flowId: string,
  name: string,
  verdict: FlowReport["verdict"],
): FlowReport {
  return {
    flow_id: flowId,
    flow_name: name,
    run_id: `run_${flowId}`,
    verdict,
    steps_passed: verdict === "passed" ? 4 : 2,
    steps_total: 4,
    steps: [],
  };
}

export const Go: Story = {
  args: {
    state: "go",
    prUrl: "https://github.com/fideslayer/web/pull/953",
    report: {
      flows: [
        flow("login", "Sign in", "passed"),
        flow("checkout", "Checkout", "passed"),
        flow("settings", "Settings", "passed"),
      ],
      failedFlowIds: [],
      summary:
        "All three flows passed on the head commit. Sign-in, checkout and settings behave as the flows describe.",
    },
  },
};

export const NoGo: Story = {
  args: {
    state: "no-go",
    prUrl: "https://github.com/fideslayer/web/pull/953",
    report: {
      flows: [
        flow("login", "Sign in", "passed"),
        flow("checkout", "Checkout", "failed"),
        flow("settings", "Settings", "failed"),
      ],
      failedFlowIds: ["checkout", "settings"],
      summary:
        "Two flows failed. Checkout stops at the payment step and settings never saves.",
    },
  },
};
