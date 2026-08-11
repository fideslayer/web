import type { EnvironmentPromptDraft } from "./runEnvironment";
import type { ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";
import {
  environmentPreview,
  selectedEnvironment,
  systemName,
} from "./runEnvironment";
import { defaultEnvironmentPrompts } from "./environmentPreferences";

type ChangeKind =
  "pull_request" | "branch" | "release_candidate" | "manual_check";

export interface RunSetupState {
  changeKind: ChangeKind;
  changeRef: string;
  changeSummary: string;
  selectedSystemName: string;
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
  privateEnvironment: boolean;
  authHint: string;
  sensitiveAuthHint: boolean;
  selectedExistingFlowIds: string[];
  selectedReportIds: string[];
  goal: string;
  agentCount: string;
}

export interface RunPreview {
  accessPolicy: string;
  change: string;
  environment: string;
  mission: string;
  agentCount: number | null;
  blocks: ReportTemplateBlock[];
  questions: string[];
}

export const initialRunSetup: RunSetupState = {
  changeKind: "manual_check",
  changeRef: "",
  changeSummary: "",
  selectedSystemName: "Product web app",
  selectedEnvironment: "staging",
  environments: defaultEnvironmentPrompts,
  privateEnvironment: false,
  authHint: "",
  sensitiveAuthHint: true,
  selectedExistingFlowIds: [],
  selectedReportIds: [],
  goal: "",
  agentCount: "2",
};

export function createInitialRunSetup(): RunSetupState {
  const environments = defaultEnvironmentPrompts;
  const firstEnvironment = environments[0];
  return {
    ...initialRunSetup,
    selectedSystemName: systemName(firstEnvironment),
    selectedEnvironment: firstEnvironment?.id ?? "",
    environments,
  };
}

export function validateRunSetup(state: RunSetupState): string | null {
  if (!selectedEnvironment(state))
    return "Pick an environment with an initial prompt.";
  if (!selectedEnvironment(state)?.initialPrompt.trim())
    return "Environment initial prompt is required.";
  if (state.selectedExistingFlowIds.length === 0)
    return "Select at least one saved Flow.";
  if (state.selectedReportIds.length === 0)
    return "Select at least one workspace Report.";
  return null;
}

export function deriveRunPreview(state: RunSetupState): RunPreview {
  return {
    accessPolicy:
      selectedEnvironment(state)?.accessPolicy?.workspace_id ||
      "default workspace policy",
    change: describeChange(state),
    environment: environmentPreview(state),
    mission: state.goal.trim() || "No Flow goal provided.",
    agentCount: Number.isInteger(Number(state.agentCount))
      ? Number(state.agentCount)
      : null,
    blocks: [],
    questions: [],
  };
}

function describeChange(state: RunSetupState): string {
  const summary = state.changeSummary.trim();
  const reference = state.changeRef.trim();
  const label = {
    pull_request: "Pull request",
    branch: "Branch",
    release_candidate: "Release candidate",
    manual_check: "Manual check",
  }[state.changeKind];
  if (summary && reference) return `${label} ${reference}: ${summary}`;
  if (summary) return `${label}: ${summary}`;
  if (reference) return `${label} ${reference}`;
  return "Manual validation";
}
