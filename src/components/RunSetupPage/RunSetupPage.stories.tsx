import type { Meta, StoryObj } from "@storybook/react-vite";
import { RunSetupPage } from "./RunSetupPage";
import { initialRunSetup } from "./runSetup";

const meta = { title: "Components/RunSetupPage", component: RunSetupPage } satisfies Meta<typeof RunSetupPage>;
export default meta;
type Story = StoryObj<typeof meta>;

const existingFlows = [
  { id: "flow_export", name: "Export evidence flow", site_url: "https://stg.guidde.com", goal: "Confirm export evidence loads for human review.", auth_hint: null, success_hint: null, report_template: null, agent_count: 1, agent_roles: null, created_at: "2026-08-01T00:00:00Z" },
  { id: "flow_onboarding", name: "Onboarding flow", site_url: "https://stg.guidde.com", goal: "Open onboarding and create the first guide.", auth_hint: null, success_hint: null, report_template: null, agent_count: 1, agent_roles: null, created_at: "2026-08-01T00:00:00Z" },
];
const existingReports = [{ id: "report-release", workspace_id: "workspace-guidde", name: "Release readiness", description: "Questions and evidence required for a release review.", template: { blocks: [] }, created_at: "2026-08-08T00:00:00Z", updated_at: "2026-08-08T00:00:00Z" }];

export const Default: Story = {
  args: {
    activeStepIndex: 2,
    initialState: { ...initialRunSetup, changeRef: "PR #42", changeSummary: "Clearer validation run setup and review surface.", selectedExistingFlowIds: ["flow_export"], selectedReportIds: ["report-release"], environments: [{ id: "staging", systemName: "Product web app", name: "staging", initialPrompt: "Run against https://stg.guidde.com with the shared release-owner account." }], selectedEnvironment: "staging" },
    existingFlows,
    existingReports,
    onStarted: () => undefined,
  },
};

export const MissingReport: Story = {
  args: {
    activeStepIndex: 3,
    initialState: { ...initialRunSetup, selectedExistingFlowIds: ["flow_export"], environments: [{ id: "staging", systemName: "Product web app", name: "staging", initialPrompt: "Run against https://stg.guidde.com." }], selectedEnvironment: "staging" },
    existingFlows,
    existingReports: [],
    onStarted: () => undefined,
  },
};
