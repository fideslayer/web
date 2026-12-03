import type { EnvironmentPromptDraft } from "./runEnvironment";
import type { ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";
import {
  environmentPreview,
  type EnvironmentPreview,
  selectedEnvironment,
  systemName,
} from "./runEnvironment";
import { defaultEnvironmentPrompts } from "./environmentPreferences";
import type { TranslationKey } from "../../i18n";

type Translate = (key: TranslationKey) => string;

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
  change: string;
  environment: EnvironmentPreview | null;
  environmentPrompt: string;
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

export function validateRunSetup(state: RunSetupState): TranslationKey | null {
  if (!selectedEnvironment(state)) return "wf.setup.errorPickEnvironment";
  if (!selectedEnvironment(state)?.prompt.trim())
    return "wf.setup.errorPromptRequired";
  if (state.selectedExistingFlowIds.length === 0)
    return "wf.setup.errorSelectFlow";
  if (state.selectedReportIds.length === 0) return "wf.setup.errorSelectReport";
  return null;
}

export function deriveRunPreview(
  state: RunSetupState,
  translate: Translate,
): RunPreview {
  return {
    change: describeChange(state, translate),
    environment: environmentPreview(state),
    environmentPrompt: selectedEnvironment(state)?.prompt.trim() || "",
    mission: state.goal.trim() || translate("wf.setup.noFlowGoal"),
    agentCount: Number.isInteger(Number(state.agentCount))
      ? Number(state.agentCount)
      : null,
    blocks: [],
    questions: [],
  };
}

function describeChange(state: RunSetupState, translate: Translate) {
  const summary = state.changeSummary.trim();
  const reference = state.changeRef.trim();
  const label = translate(changeKindKeys[state.changeKind]);
  if (summary && reference) return `${label} ${reference}: ${summary}`;
  if (summary) return `${label}: ${summary}`;
  if (reference) return `${label} ${reference}`;
  return translate("ui.setup.manualValidation");
}

const changeKindKeys: Record<ChangeKind, TranslationKey> = {
  pull_request: "wf.setup.pullRequest",
  branch: "ui.setup.changeKind.branch",
  release_candidate: "ui.setup.changeKind.releaseCandidate",
  manual_check: "ui.setup.changeKind.manualCheck",
};
