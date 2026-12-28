import type { Meta, StoryObj } from "@storybook/react-vite";
// screenshot-policy: story-provider-only (Registry contract fixture only)
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { RunSetupPage } from "./RunSetupPage";
import { initialRunSetup } from "./runSetup";
import { HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { HelpLabel } from "./setup-steps/SetupHelp";

const meta = {
  title: "Components/RunSetupPage",
  component: RunSetupPage,
  // screenshot-policy: story-provider-only (the provider adds no visible UI)
  decorators: [
    (Story) => (
      <WorkspaceContextProvider fallbackWorkspaceIds={["workspace-story"]}>
        <Story />
      </WorkspaceContextProvider>
    ),
  ],
} satisfies Meta<typeof RunSetupPage>;
export default meta;
type Story = StoryObj<typeof meta>;

const flows = [
  // screenshot-policy: nonvisual-query-rewire
  {
    id: "flow-export",
    system_id: "Product web app",
    name: "Export review evidence",
    instructions: "Confirm exports",
    mermaid_flowchart: "flowchart TD\nStart --> Complete",
    report_ids: [],
    created_at: "2026-08-01T00:00:00Z",
  },
];
const reports = [
  {
    id: "report-release",
    system_id: "Product web app",
    name: "Release readiness",
    description: "Required evidence",
    template: { blocks: [] },
    created_at: "2026-08-08T00:00:00Z",
    updated_at: "2026-08-08T00:00:00Z",
  },
];

export const Default: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: {
      ...initialRunSetup,
      selectedExistingFlowIds: ["flow-export"],
      selectedReportIds: ["report-release"],
    },
    onStarted: () => undefined,
  },
};

export const CreatesReadyRun: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: {
      ...initialRunSetup,
      selectedExistingFlowIds: ["flow-export"],
      selectedReportIds: ["report-release"],
    },
    onStarted: () => undefined,
  },
};

export const ReportPreselected: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: initialRunSetup,
    initialReportIds: ["report-release"],
    onStarted: () => undefined,
  },
};

export const FlowchartContract: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: {
      ...initialRunSetup,
      selectedExistingFlowIds: ["flow-export"],
    },
    onStarted: () => undefined,
  },
};

export const HelpNearRightEdge: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: initialRunSetup,
    onStarted: () => undefined,
  },
  render: () => (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        maxWidth: 390,
        padding: 24,
        width: "100%",
      }}
    >
      <HelpTooltip label="Connect Flows" opened>
        Select the saved Flow missions that this Validation should run against
        the selected Environment.
      </HelpTooltip>
    </div>
  ),
};

export const FlowsHelpOpen: Story = {
  args: {
    existingFlows: flows,
    existingReports: reports,
    initialState: initialRunSetup,
    onStarted: () => undefined,
  },
  // Focus the trigger on mount: :focus-within opens the popover, so the capture shows it open.
  render: () => (
    <div ref={(node) => node?.querySelector("button")?.focus()}>
      <HelpLabel help="Select the saved Flow missions that this Validation should run against the selected Environment.">
        Connect Flows
      </HelpLabel>
    </div>
  ),
};
