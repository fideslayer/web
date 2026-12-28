import type { FormEvent } from "react"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Flow } from "../../../api";
import { APP_PATHS } from "../../../app/paths";
import { useCreateFlowMutation } from "../../../app/queries/flowsAndRuns";
import { flowInstructionErrorMessage } from "../instructions-budget/flow-instructions-error";
import { useTranslation } from "../../../i18n";
import { FidesButton } from "../../FidesButton/FidesButton";
import { FlowInstructionsField } from "../FlowInstructionsField";
import {
  FLOW_INSTRUCTIONS_MAX_ROWS,
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "../instructions-budget/flow-instructions-budget";
import { useSystemFlowReferenceNames } from "../hooks/useSystemFlowReferenceNames";

type FlowGoalStepProperties = { systemId: string };

export function FlowGoalStep({ systemId }: FlowGoalStepProperties) {
  const { t } = useTranslation();
  const router = useRouter();
  const createFlowMutation = useCreateFlowMutation();
  const flowReferenceNames = useSystemFlowReferenceNames(systemId);
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await prepareFlowInstructionsLayout();
      if (measureFlowInstructions(instructions) > FLOW_INSTRUCTIONS_MAX_ROWS) {
        setError(t("ui.flow.budgetError"));
        return;
      }
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(instructions),
        instructions,
        report_ids: [],
      });
      await navigateToSystemFlows(router, flow);
    } catch (error_) {
      setError(flowInstructionErrorMessage(error_, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <FlowInstructionsField
        id="flow-prompt"
        flowReferenceNames={flowReferenceNames}
        error={error === t("ui.flow.budgetError") ? error : null}
        value={instructions}
        onChange={(value) => {
          setInstructions(value);
          setError(null);
        }}
      />
      {error ? (
        <div className="error" role="alert">
          {error}
        </div>
      ) : null}
      <FidesButton loading={busy} type="submit">
        {busy ? t("ui.flow.creating") : t("ui.flow.create")}
      </FidesButton>
    </form>
  );
}

async function navigateToSystemFlows(
  router: ReturnType<typeof useRouter>,
  flow: Flow,
) {
  await router.push(
    flow.system_id ? APP_PATHS.systemFlows(flow.system_id) : APP_PATHS.home,
  );
}
function nameFromPrompt(prompt: string) {
  return prompt.trim().slice(0, 40);
}
