import type { ReportBlockType } from "./reportTemplate";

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
  evidence: "Attach run proof: screenshots, timelines, traces, or logs.",
};
