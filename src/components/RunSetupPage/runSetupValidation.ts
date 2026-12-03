import { deriveRunPreview } from "./runSetup";
import type { RunSetupState } from "./runSetup";

export function buildValidationContext(
  state: RunSetupState,
  translate: Parameters<typeof deriveRunPreview>[1],
) {
  const preview = deriveRunPreview(state, translate);
  return {
    kind: state.changeKind,
    reference: state.changeRef.trim() || null,
    summary: state.changeSummary.trim() || preview.change,
    selected_report_ids: state.selectedReportIds,
  };
}
