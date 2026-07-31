import type { Meta, StoryObj } from "@storybook/react-vite";
import { containerSnapshot, evidence, runs } from "../../stories/mockData";
import {
  AgentReport,
  AgentVerdict,
  ContainerSnapshot,
  LangSmithSection,
  LogsSection,
  RunLinks,
} from "./RunDetailSections";
import { ParallelAgentSection } from "./ParallelAgentSection";
import { EvidenceCaptureSummary } from "./EvidenceCaptureSummary";

const meta = {
  title: "Components/RunDetailSections",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const RunLinksReady: Story = {
  render: () => (
    <RunLinks
      langsmithTraceHref="https://smith.langchain.com/o/demo/projects/p/demo/r/abc123"
      langsmithTracePending={false}
      playwrightTraceViewerHref="https://trace.playwright.dev/?trace=https%3A%2F%2Fexample.com%2Ftrace.zip"
    />
  ),
};

export const RunLinksPending: Story = {
  render: () => <RunLinks langsmithTraceHref={null} langsmithTracePending playwrightTraceViewerHref={null} />,
};

export const AgentVerdictScored: Story = {
  render: () => <AgentVerdict run={runs[1]} />,
};

export const AgentReportText: Story = {
  render: () => <AgentReport answers={runs[1].report_answers} report={runs[1].report} />,
};

export const ContainerSnapshotCard: Story = {
  render: () => <ContainerSnapshot snapshot={containerSnapshot} />,
};

export const LangSmithTrace: Story = {
  render: () => <LangSmithSection langsmith={evidence.langsmith} langsmithTraceHref={evidence.langsmith?.url} />,
};

export const Logs: Story = {
  render: () => <LogsSection logs={evidence.logs} />,
};

export const EvidenceCaptureRequiredMissing: Story = {
  render: () => <EvidenceCaptureSummary summary={evidence.artifact_summary} />,
};

export const DuplicateFallbackChildOutcomes: Story = {
  render: () => (
    <ParallelAgentSection
      evidence={{
        ...evidence,
        parent_review: {
          ...evidence.parent_review,
          agent_outcomes: [
            evidence.parent_review.agent_outcomes[0],
            {
              ...evidence.parent_review.agent_outcomes[0],
              agent_run_id: "child_agent_result_missing",
              role: "challenge_edge",
              summary: "Challenge agent result was unavailable, so parent review used available evidence.",
            },
            {
              ...evidence.parent_review.agent_outcomes[0],
              agent_run_id: "child_agent_result_missing",
              role: "challenge_edge",
              summary: "Second challenge agent result was unavailable during aggregation.",
            },
          ],
        },
      }}
    />
  ),
};
