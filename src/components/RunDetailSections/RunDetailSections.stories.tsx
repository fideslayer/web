import type { Meta, StoryObj } from "@storybook/react-vite";
import { containerSnapshot, evidence, runs } from "../../stories/sampleData";
import {
  AgentVerdict,
  ContainerSnapshot,
  LangSmithSection,
  RunLinks,
} from "./RunDetailSections";
import { AgentReport } from "./agent-report/AgentReport";
import { LogsSection } from "./logs/LogsSection";
import { AdapterStatusSection } from "./adapter-status/AdapterStatusSection";
import { EvidenceCaptureSummary } from "./evidence/EvidenceCaptureSummary";
import { apiOnlyArtifactSummary } from "../../stories/evidence-fixtures/artifactSummaries";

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
  render: () => (
    <RunLinks
      langsmithTraceHref={null}
      langsmithTracePending
      playwrightTraceViewerHref={null}
    />
  ),
};

export const AgentVerdictScored: Story = {
  render: () => <AgentVerdict run={runs[1]} />,
};

export const AgentReportText: Story = {
  render: () => <AgentReport evidence={evidence} />,
};

export const LegacyAdapterNotApplicable: Story = {
  render: () => (
    <AdapterStatusSection
      status={{
        adapter_status: "not_applicable",
        namespace: null,
        job_name: null,
        job_status: "not_applicable",
        pod_status_summary: null,
        artifact_status: "available",
        last_transition_at: null,
        reason: "legacy_runtime_snapshot",
        message: "Legacy runtime snapshot has no Kubernetes adapter status.",
        diagnostic_refs: [],
      }}
    />
  ),
};

export const ContainerSnapshotCard: Story = {
  render: () => <ContainerSnapshot snapshot={containerSnapshot} />,
};

export const LangSmithTrace: Story = {
  render: () => (
    <LangSmithSection
      langsmith={evidence.langsmith}
      langsmithTraceHref={evidence.langsmith?.url}
    />
  ),
};

export const Logs: Story = {
  render: () => <LogsSection logs={evidence.logs} />,
};

export const KubernetesLogsHiddenUntilDevMode: Story = {
  render: () => (
    <LogsSection devMode={false} isKubernetesRuntime logs={evidence.logs} />
  ),
};

export const KubernetesLogsVisibleInDevMode: Story = {
  render: () => (
    <LogsSection devMode isKubernetesRuntime logs={evidence.logs} />
  ),
};

export const EvidenceCaptureRequiredMissing: Story = {
  render: () => <EvidenceCaptureSummary summary={evidence.artifact_summary} />,
};

export const ApiOnlyReport: Story = {
  render: () => <EvidenceCaptureSummary summary={apiOnlyArtifactSummary} />,
};
