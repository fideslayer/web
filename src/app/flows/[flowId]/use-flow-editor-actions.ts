import type { FormEvent } from "react";
import { useState } from "react";
import { useTranslation } from "../../../i18n";
import {
  useCreateFlowVersionMutation,
  useUpdateFlowMutation,
} from "../../queries/flowsAndRuns";
import {
  FLOW_INSTRUCTIONS_MAX_ROWS,
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "../../../components/FlowForm/instructions-budget/flow-instructions-budget";
import { flowInstructionErrorKey } from "../../../components/FlowForm/instructions-budget/flow-instructions-error";

type FlowEditorActions = {
  flowId: string;
  name: string;
  instructions: string;
  originalInstructions: string | undefined;
  reportIds: string[];
  onSaved: () => void;
};

/** Save guards preserve oversized legacy source when only metadata changes. */
export function useFlowEditorActions({
  flowId,
  name,
  instructions,
  originalInstructions,
  reportIds,
  onSaved,
}: FlowEditorActions) {
  const { t } = useTranslation();
  const createFlowVersionMutation = useCreateFlowVersionMutation();
  const updateFlowMutation = useUpdateFlowMutation();
  const [error, setError] = useState<string | null>(null);
  const [versionCreated, setVersionCreated] = useState(false);
  const [isSaving, setSaving] = useState(false);

  function showError(error: unknown) {
    const key = flowInstructionErrorKey(error);
    setError(
      key ? t(key) : error instanceof Error ? error.message : String(error),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (instructions !== originalInstructions) {
        await prepareFlowInstructionsLayout();
        if (
          measureFlowInstructions(instructions) > FLOW_INSTRUCTIONS_MAX_ROWS
        ) {
          setError(t("ui.flow.budgetError"));
          return;
        }
      }
      await updateFlowMutation.mutateAsync({
        flowId,
        name,
        instructions,
        report_ids: reportIds,
      });
      onSaved();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function createVersion() {
    setError(null);
    setVersionCreated(false);
    try {
      await createFlowVersionMutation.mutateAsync(flowId);
      setVersionCreated(true);
    } catch (error) {
      showError(error);
    }
  }

  return {
    error,
    setError,
    versionCreated,
    submit,
    createVersion,
    isSaving,
    isCreatingVersion: createFlowVersionMutation.isPending,
  };
}
