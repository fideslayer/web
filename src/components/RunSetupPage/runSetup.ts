import type { Flow } from "../../api";
import { createReportBlock, normalizeReportBlocks, reportBlockToJson } from "../ReportTemplateEditor/reportTemplate";
import type { ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";
import type { EnvironmentPromptDraft } from "./runEnvironment";
import { environmentPreview, extractFirstUrl, selectedEnvironment, selectedSiteUrl, systemName } from "./runEnvironment";
import { defaultEnvironmentPrompts, readEnvironmentPrompts } from "./environmentPreferences";

type ChangeKind = "pull_request" | "branch" | "release_candidate" | "manual_check";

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
  goal: string;
  reportBlocks: ReportTemplateBlock[];
  agentCount: string;
}

export interface RunPreview {
  accessPolicy: string; change: string; environment: string; mission: string; context: string;
  blocks: ReportTemplateBlock[]; questions: string[]; evidence: string[]; agentCount: number | null;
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
  goal: "",
  reportBlocks: [
    { ...createReportBlock("question"), id: "run_question_end_to_end", title: "End-to-end workflow", prompt: "Does the changed workflow work end to end?" },
    { ...createReportBlock("evidence"), id: "run_evidence_screenshot", title: "Key state screenshot", prompt: "Screenshot of the key state" },
    { ...createReportBlock("evidence"), id: "run_evidence_timeline", title: "Run timeline", prompt: "Run timeline" },
  ],
  agentCount: "2",
};

export function createInitialRunSetup(): RunSetupState {
  const environments = readEnvironmentPrompts();
  const firstEnvironment = environments[0];
  return { ...initialRunSetup, selectedSystemName: systemName(firstEnvironment), selectedEnvironment: firstEnvironment?.id ?? "", environments };
}

export function validateRunSetup(state: RunSetupState): string | null {
  if (!selectedEnvironment(state)) return "Pick an environment with an initial prompt.";
  if (!selectedEnvironment(state)?.initialPrompt.trim()) return "Environment initial prompt is required.";
  if (!extractFirstUrl(selectedEnvironment(state)?.initialPrompt ?? "")) return "Environment prompt needs a URL.";
  if (!state.goal.trim()) return "Run goal is required.";
  if (state.privateEnvironment && !state.authHint.trim()) return "Private environments need auth or access hints before the run starts.";
  parseAgentCount(state.agentCount);
  return null;
}

export function deriveRunPreview(state: RunSetupState): RunPreview {
  const blocks = normalizeReportBlocks(state.reportBlocks);
  const questions = blocks.filter((block) => block.type === "question").map((block) => block.prompt || block.title);
  const evidence = blocks.filter((block) => block.type === "evidence").map((block) => block.prompt || block.title);
  return {
    accessPolicy: selectedEnvironment(state)?.accessPolicy?.workspace_id || "default workspace policy",
    change: describeChange(state),
    environment: environmentPreview(state),
    mission: state.goal.trim() || "Missing run goal",
    context: redactSetupPreview(state),
    blocks,
    questions: questions.length > 0 ? questions : ["Reporter should summarize release confidence."],
    evidence: evidence.length > 0 ? evidence : ["Final Report"],
    agentCount: safeAgentCount(state.agentCount),
  };
}

export function buildRunFlow(state: RunSetupState): Omit<Flow, "id" | "created_at"> {
  const preview = deriveRunPreview(state);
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
      mode: "run_run",
      change: preview.change,
      environment: preview.environment,
      blocks: preview.blocks.map(reportBlockToJson),
      questions: preview.questions.map((question, index) => ({
        id: questionBlocks[index]?.id ?? `run_${String(index + 1)}`,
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
  return "Manual release check";
}

function flowName(preview: RunPreview): string {
  const base = preview.change === "Manual release check" ? preview.mission : preview.change;
  return base.slice(0, 56);
}

function redactSetupPreview(state: RunSetupState): string {
  if (!state.authHint.trim()) return state.privateEnvironment ? "Private environment; auth hints missing." : "No auth hints provided.";
  return state.sensitiveAuthHint ? "Auth/environment hints provided and redacted in preview." : state.authHint.trim();
}
