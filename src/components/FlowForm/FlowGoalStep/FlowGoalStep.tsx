import type { FormEvent } from "react"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Flow } from "../../../api";
import { APP_PATHS } from "../../../app/paths";
import { useCreateFlowMutation } from "../../../app/queries/flowsAndRuns";
import { useTranslation } from "../../../i18n";
import { FidesButton } from "../../FidesButton/FidesButton";
import { MarkdownEditor } from "../../MarkdownEditor/MarkdownEditor";
import { useSystemFlowReferenceNames } from "../useSystemFlowReferenceNames";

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
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(instructions),
        instructions,
        report_ids: [],
      });
      await navigateToSystemFlows(router, flow);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <label htmlFor="flow-prompt">{t("ui.flow.instructions")}</label>
      <MarkdownEditor
        ariaLabel={t("ui.flow.instructions")}
        flowReferenceNames={flowReferenceNames}
        id="flow-prompt"
        minRows={6}
        placeholder={t("ui.flow.instructionsPlaceholder")}
        required
        value={instructions}
        onChange={setInstructions}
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
