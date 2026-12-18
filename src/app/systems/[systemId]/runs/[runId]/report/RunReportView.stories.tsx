import type { Meta, StoryObj } from "@storybook/react-vite";
import type {
  AgentSummarySpan,
  ArtifactReference,
  FlowReport,
} from "../../../../../../apiTypes";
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

const SHOT =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='440' height='250'%3E%3Crect width='440' height='250' fill='%23eee'/%3E%3C/svg%3E";

const manifest: ArtifactReference[] = [
  {
    artifact_id: "shot_1",
    cited_by: ["login"],
    content_type: "image/svg+xml",
    kind: "screenshot",
    label: "Screenshot at 0:33",
    object_key: null,
    purpose: "review",
    reason: null,
    requirement: "optional",
    retention_status: "retained",
    status: "ready",
    url: SHOT,
  },
];

const evidenceArgs = { manifest };

const spans: AgentSummarySpan[] = [
  {
    text: "The intro banner is hidden for returning users",
    flow_id: "login",
    evidence: [
      { kind: "step", step_key: "03" },
      { kind: "artifact", artifact_id: "shot_1" },
      { kind: "video", artifact_id: "vid_1", start_ms: 30000, end_ms: 38000 },
      { kind: "log", artifact_id: "log_1", start_line: 1, end_line: 3 },
    ],
  },
];

export const GoWithEvidence: Story = {
  parameters: { colorScheme: "light" },
  args: {
    ...Go.args,
    ...evidenceArgs,
    report: {
      ...Go.args!.report!,
      summary: "The intro banner is hidden for returning users. Sign-in works.",
      summarySpans: spans,
      logs: [
        "00:31  open Systems list",
        "00:33  assert #intro-banner is hidden ... ok",
        "00:34  dismiss banner not needed",
      ],
    },
  },
};
