import { deriveRunPreview } from "./runSetup";
import type { RunSetupState } from "./runSetup";

export function buildReleaseCheckContext(state: RunSetupState) {
  const preview = deriveRunPreview(state);
  return {
    kind: state.changeKind,
    reference: state.changeRef.trim() || null,
    summary: state.changeSummary.trim() || preview.change,
    report_questions: preview.questions,
    evidence_requirements: preview.evidence,
  };
}
