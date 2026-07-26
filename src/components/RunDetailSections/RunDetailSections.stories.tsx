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
