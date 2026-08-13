import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { APP_PATHS } from "../../paths";
import { useTranslation } from "../../../i18n";
import {
  useDeleteFlowMutation,
  useFlowQuery,
  useUpdateFlowMutation,
} from "../../queries/flowsAndRuns";

export function FlowPage() {
  const { t } = useTranslation();
  const flowId = useParams().flowId ?? "";
  const navigate = useNavigate();
  const flowQuery = useFlowQuery(flowId);
  const updateFlowMutation = useUpdateFlowMutation();
  const deleteFlowMutation = useDeleteFlowMutation();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!flowQuery.data) return;
    setName(flowQuery.data.name);
    setGoal(flowQuery.data.goal);
  }, [flowQuery.data]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await updateFlowMutation.mutateAsync({ flowId, name, goal });
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  }

  async function deleteFlow() {
    setError(null);
    try {
      await deleteFlowMutation.mutateAsync(flowId);
      void navigate(APP_PATHS.home);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  }

  if (flowQuery.isLoading)
    return <p className="muted">{t("ui.flow.loading")}</p>;
  if (flowQuery.error || !flowQuery.data) {
    return (
      <p className="error" role="alert">
        {String(flowQuery.error ?? t("ui.flow.notFound"))}
      </p>
    );
  }

  return (
    <section className="new-flow-page" aria-labelledby="flow-page-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2 id="flow-page-title">{flowQuery.data.name}</h2>
      </div>
      <form onSubmit={(event) => void submit(event)}>
        <label htmlFor="flow-name">{t("ui.flow.name")}</label>
        <input
          id="flow-name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <label htmlFor="flow-goal">{t("ui.coverage.goal")}</label>
        <textarea
          id="flow-goal"
          required
          rows={6}
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
        />
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}
        <FidesButton loading={updateFlowMutation.isPending} type="submit">
          {t("ui.flow.save")}
        </FidesButton>
        {confirmingDelete ? (
          <div role="alert">
            <p>{t("ui.flow.deleteConfirm")}</p>
            <FidesButton
              color="red"
              loading={deleteFlowMutation.isPending}
              onClick={() => {
                void deleteFlow();
              }}
              type="button"
            >
              {t("ui.flow.delete")}
            </FidesButton>
            <FidesButton
              onClick={() => setConfirmingDelete(false)}
              type="button"
              variant="subtle"
            >
              {t("app.settings.account.cancel")}
            </FidesButton>
          </div>
        ) : (
          <FidesButton
            color="red"
            onClick={() => setConfirmingDelete(true)}
            type="button"
          >
            {t("ui.flow.delete")}
          </FidesButton>
        )}
      </form>
    </section>
  );
}
