import { deriveRunPreview } from "./runSetup";
import type { RunSetupState } from "./runSetup";

export function buildValidationContext(state: RunSetupState) {
  const preview = deriveRunPreview(state);
  return {
    kind: state.changeKind,
    reference: state.changeRef.trim() || null,
    summary: state.changeSummary.trim() || preview.change,
    selected_report_ids: state.selectedReportIds,
  };
}
