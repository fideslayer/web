import type { ReportBlockType } from "./reportTemplateTypes";

export const defaultTitle: Record<ReportBlockType, string> = {
  section: "Validation confidence summary",
  question: "Reviewer question",
  evidence: "Evidence requirement",
};

export const defaultPrompt: Record<ReportBlockType, string> = {
  section:
    "Summarize what changed, what was tested, and the human review context.",
  question:
    "What should the reviewer know before trusting the validation recommendation?",
  evidence:
    "Attach proof from the run, such as screenshots, timelines, traces, or logs.",
};

export const blockLabels: Record<ReportBlockType, string> = {
  section: "Section",
  question: "Question",
  evidence: "Evidence",
};

export const titlePlaceholder: Record<ReportBlockType, string> = {
  section: "Section title, e.g. Validation confidence summary",
  question: "Question title, e.g. Login works",
  evidence: "Evidence name, e.g. Checkout screenshot",
};

export const promptPlaceholder: Record<ReportBlockType, string> = {
  section: "Instructions for this Report section",
  question: "Question the agent must answer with rationale and confidence",
  evidence: "Evidence the agent must collect or link",
};
