import type { Flow } from "../../api";

type ChangeKind = "pull_request" | "branch" | "release_candidate" | "manual_check";

export interface DogfoodSetupState {
  changeKind: ChangeKind;
  changeRef: string;
  changeSummary: string;
  targetUrl: string;
  privateEnvironment: boolean;
  authHint: string;
  sensitiveAuthHint: boolean;
  goal: string;
  reportQuestions: string;
  evidenceRequirements: string;
  agentCount: string;
}

export interface DogfoodPreview {
  change: string;
  environment: string;
  mission: string;
  context: string;
  questions: string[];
  evidence: string[];
  agentCount: number | null;
}

export const initialDogfoodSetup: DogfoodSetupState = {
  changeKind: "manual_check",
  changeRef: "",
  changeSummary: "",
  targetUrl: "",
  privateEnvironment: false,
  authHint: "",
  sensitiveAuthHint: true,
  goal: "",
  reportQuestions: "Does the changed workflow work end to end?",
  evidenceRequirements: "Screenshot of the key state\nRun timeline\nFinal Report",
  agentCount: "2",
};

export function validateDogfoodSetup(state: DogfoodSetupState): string | null {
  if (!state.targetUrl.trim()) return "Integrated environment URL is required.";
  if (!state.goal.trim()) return "Dogfood flow goal is required.";
  if (state.privateEnvironment && !state.authHint.trim()) {
    return "Private environments need auth or access hints before the run starts.";
  }
  parseAgentCount(state.agentCount);
  return null;
}

export function deriveDogfoodPreview(state: DogfoodSetupState): DogfoodPreview {
  const questions = splitLines(state.reportQuestions);
  const evidence = splitLines(state.evidenceRequirements);
  return {
    change: describeChange(state),
    environment: state.targetUrl.trim() || "Missing integrated environment URL",
    mission: state.goal.trim() || "Missing dogfood goal",
    context: redactSetupPreview(state),
    questions: questions.length > 0 ? questions : ["Reporter should summarize release confidence."],
    evidence: evidence.length > 0 ? evidence : ["Final Report"],
    agentCount: safeAgentCount(state.agentCount),
  };
}

export function buildDogfoodFlow(state: DogfoodSetupState): Omit<Flow, "id" | "created_at"> {
  const preview = deriveDogfoodPreview(state);
  return {
    name: flowName(preview),
    target_url: state.targetUrl.trim(),
    goal: state.goal.trim(),
    auth_hint: state.authHint.trim() || null,
    agent_count: parseAgentCount(state.agentCount),
    success_hint: null,
    agent_roles: null,
    report_template: {
      mode: "dogfood_run",
      change: preview.change,
      environment: preview.environment,
      questions: preview.questions.map((question, index) => ({
        id: `dogfood_${index + 1}`,
        question,
        answer_type: "narrative",
      })),
      evidence_requirements: preview.evidence,
    },
  };
}

function parseAgentCount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3) {
    throw new Error("Agent count must be an integer from 1 to 3.");
  }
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
  const label = changeLabels[state.changeKind];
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

function splitLines(value: string): string[] {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

const changeLabels: Record<ChangeKind, string> = {
  pull_request: "Pull request",
  branch: "Branch",
  release_candidate: "Release candidate",
  manual_check: "Manual check",
};
