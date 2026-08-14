import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Flow } from "../../../api";
import { APP_PATHS } from "../../../app/paths";
import { useCreateFlowMutation } from "../../../app/queries/flowsAndRuns";
import { useTranslation } from "../../../i18n";
import { FidesButton } from "../../FidesButton/FidesButton";
import { MarkdownEditor } from "../../MarkdownEditor/MarkdownEditor";

type FlowGoalStepProperties = {
  systemId: string;
};

export function FlowGoalStep({ systemId }: FlowGoalStepProperties) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createFlowMutation = useCreateFlowMutation();
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(goal),
        site_url: "",
        goal,
      });
      await navigateToSystemFlows(navigate, flow);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <label htmlFor="flow-prompt">{t("ui.coverage.goal")}</label>
      <MarkdownEditor
        ariaLabel={t("ui.coverage.goal")}
        id="flow-prompt"
        placeholder={t("ui.flow.goalPlaceholder")}
        required
        minRows={6}
        value={goal}
        onChange={setGoal}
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
  navigate: ReturnType<typeof useNavigate>,
  flow: Flow,
) {
  await navigate(
    flow.system_id ? APP_PATHS.systemFlows(flow.system_id) : APP_PATHS.home,
  );
}

function nameFromPrompt(prompt: string) {
  return prompt.trim().slice(0, 40);
}
