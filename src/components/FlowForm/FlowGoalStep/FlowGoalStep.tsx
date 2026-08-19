import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Flow } from "../../../api";
import { APP_PATHS } from "../../../app/paths";
import { useCreateFlowMutation } from "../../../app/queries/flowsAndRuns";
import { useTranslation } from "../../../i18n";
import { FidesButton } from "../../FidesButton/FidesButton";
import { MarkdownEditor } from "../../MarkdownEditor/MarkdownEditor";
import { MermaidFlowchart } from "../../MermaidFlowchart/MermaidFlowchart";
import { createFlowchartStarter } from "../../MermaidFlowchart/flowchartSource";

type FlowGoalStepProperties = { systemId: string };

export function FlowGoalStep({ systemId }: FlowGoalStepProperties) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createFlowMutation = useCreateFlowMutation();
  const [skill, setSkill] = useState("");
  const [flowchartSource, setMermaidFlowchart] = useState(
    createFlowchartStarter("Flow"),
  );
  const [flowchartValid, setFlowchartValid] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(skill),
        skill,
        mermaid_flowchart: flowchartSource,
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
      <label htmlFor="flow-prompt">{t("ui.flow.skill")}</label>
      <MarkdownEditor
        ariaLabel={t("ui.flow.skill")}
        id="flow-prompt"
        minRows={6}
        placeholder={t("ui.flow.skillPlaceholder")}
        required
        value={skill}
        onChange={setSkill}
      />
      <label htmlFor="flow-mermaid-source">{t("ui.flow.mermaidSource")}</label>
      <textarea
        className="flowchart-editor"
        id="flow-mermaid-source"
        required
        value={flowchartSource}
        onChange={(event) => setMermaidFlowchart(event.target.value)}
      />
      <MermaidFlowchart
        source={flowchartSource}
        onValidationChange={setFlowchartValid}
      />
      {error ? (
        <div className="error" role="alert">
          {error}
        </div>
      ) : null}
      <FidesButton disabled={!flowchartValid} loading={busy} type="submit">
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
