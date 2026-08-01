import type { Flow } from "../../api";
import { createReportBlock, normalizeReportBlocks, reportBlockToJson } from "../ReportTemplateEditor/reportTemplate";
import type { ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";
import type { EnvironmentPromptDraft } from "./dogfoodEnvironment";
import { environmentPreview, extractFirstUrl, selectedEnvironment, selectedSiteUrl } from "./dogfoodEnvironment";
import { defaultEnvironmentPrompts, readEnvironmentPrompts } from "./environmentPreferences";

type ChangeKind = "pull_request" | "branch" | "release_candidate" | "manual_check";

export interface DogfoodSetupState {
  changeKind: ChangeKind;
  changeRef: string;
  changeSummary: string;
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
  privateEnvironment: boolean;
  authHint: string;
  sensitiveAuthHint: boolean;
  selectedExistingFlowIds: string[];
  goal: string;
  reportBlocks: ReportTemplateBlock[];
  agentCount: string;
}

export interface DogfoodPreview {
  accessPolicy: string; change: string; environment: string; mission: string; context: string;
  blocks: ReportTemplateBlock[]; questions: string[]; evidence: string[]; agentCount: number | null;
}

export const initialDogfoodSetup: DogfoodSetupState = {
  changeKind: "manual_check",
  changeRef: "",
  changeSummary: "",
  selectedEnvironment: "staging",
  environments: defaultEnvironmentPrompts,
  privateEnvironment: false,
  authHint: "",
  sensitiveAuthHint: true,
  selectedExistingFlowIds: [],
  goal: "",
  reportBlocks: [
    { ...createReportBlock("question"), id: "dogfood_question_end_to_end", title: "End-to-end workflow", prompt: "Does the changed workflow work end to end?" },
    { ...createReportBlock("evidence"), id: "dogfood_evidence_screenshot", title: "Key state screenshot", prompt: "Screenshot of the key state" },
    { ...createReportBlock("evidence"), id: "dogfood_evidence_timeline", title: "Run timeline", prompt: "Run timeline" },
  ],
  agentCount: "2",
};

export function createInitialDogfoodSetup(): DogfoodSetupState {
  const environments = readEnvironmentPrompts();
  return { ...initialDogfoodSetup, selectedEnvironment: environments[0]?.id ?? "", environments };
}

export function validateDogfoodSetup(state: DogfoodSetupState): string | null {
  if (!selectedEnvironment(state)) return "Pick an environment with an initial prompt.";
  if (!selectedEnvironment(state)?.initialPrompt.trim()) return "Environment initial prompt is required.";
  if (!extractFirstUrl(selectedEnvironment(state)?.initialPrompt ?? "")) return "Environment prompt needs a URL.";
  if (!state.goal.trim()) return "Dogfood flow goal is required.";
  if (state.privateEnvironment && !state.authHint.trim()) return "Private environments need auth or access hints before the run starts.";
  parseAgentCount(state.agentCount);
  return null;
}

export function deriveDogfoodPreview(state: DogfoodSetupState): DogfoodPreview {
  const blocks = normalizeReportBlocks(state.reportBlocks);
  const questions = blocks.filter((block) => block.type === "question").map((block) => block.prompt || block.title);
  const evidence = blocks.filter((block) => block.type === "evidence").map((block) => block.prompt || block.title);
  return {
    accessPolicy: selectedEnvironment(state)?.accessPolicy?.workspace_id || "default workspace policy",
    change: describeChange(state),
    environment: environmentPreview(state),
    mission: state.goal.trim() || "Missing dogfood goal",
    context: redactSetupPreview(state),
    blocks,
    questions: questions.length > 0 ? questions : ["Reporter should summarize release confidence."],
    evidence: evidence.length > 0 ? evidence : ["Final Report"],
    agentCount: safeAgentCount(state.agentCount),
  };
}

export function buildDogfoodFlow(state: DogfoodSetupState): Omit<Flow, "id" | "created_at"> {
  const preview = deriveDogfoodPreview(state);
  const questionBlocks = preview.blocks.filter((block) => block.type === "question");
  return {
    name: flowName(preview),
    site_url: selectedSiteUrl(state),
    goal: state.goal.trim(),
    auth_hint: state.authHint.trim() || null,
    agent_count: parseAgentCount(state.agentCount),
    success_hint: null,
    agent_roles: null,
    report_template: {
      mode: "dogfood_run",
      change: preview.change,
      environment: preview.environment,
      blocks: preview.blocks.map(reportBlockToJson),
      questions: preview.questions.map((question, index) => ({
        id: questionBlocks[index]?.id ?? `dogfood_${String(index + 1)}`,
        question,
        answer_type: questionBlocks[index]?.answerType ?? "narrative",
      })),
      evidence_requirements: preview.evidence,
    },
  };
}

function parseAgentCount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3) throw new Error("Agent count must be an integer from 1 to 3.");
  return parsed;
}

function safeAgentCount(value: string): number | null {
  try {
    return parseAgentCount(value);
  } catch {
    return null;
  }
}

function describeChange(state: DogfoodSetupState): string {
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
  return "Manual dogfood check";
}

function flowName(preview: DogfoodPreview): string {
  const base = preview.change === "Manual dogfood check" ? preview.mission : preview.change;
  return base.slice(0, 56);
}

function redactSetupPreview(state: DogfoodSetupState): string {
  if (!state.authHint.trim()) return state.privateEnvironment ? "Private environment; auth hints missing." : "No auth hints provided.";
  return state.sensitiveAuthHint ? "Auth/environment hints provided and redacted in preview." : state.authHint.trim();
}
