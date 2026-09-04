import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { useState } from "react";
import type { Run } from "../../api";
import { runApi } from "../../apiRuns";
import {
  useDeleteRunMutation,
  useStopRunMutation,
} from "../../app/queries/runDetails";
import { useTranslation } from "../../i18n";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

export function HumanReview({
  note,
  run,
  setNote,
  onDecide,
}: {
  note: string;
  run: Run;
  setNote: (note: string) => void;
  onDecide: (decision: "pass" | "block" | "exception") => void;
}) {
  const { t } = useTranslation();
  if (run.status === "running") return null;

  return (
    <section className="review">
      <h2>
        <HelpLabel help={t("ui.report.recordReview")}>
          {t("ui.review.title")}
        </HelpLabel>
      </h2>
      {run.review_decision ? (
        <p>
          {t("ui.review.marked")}{" "}
          <span className={`decision ${run.review_decision}`}>
            {run.review_decision}
          </span>
          {run.review_note && <>{run.review_note}</>}
          {run.reviewed_at && (
            <>
              {" "}
              {t("ui.review.at")} {run.reviewed_at}
            </>
          )}
        </p>
      ) : (
        <>
          <MarkdownEditor
            ariaLabel={t("ui.review.note")}
            placeholder={t("ui.review.note")}
            value={note}
            minRows={2}
            onChange={setNote}
          />
          <Group className="actions">
            <Button color="green" onClick={() => onDecide("pass")}>
              {t("ui.review.accept")}
            </Button>
            <HelpTooltip label={t("ui.review.accept")}>
              {t("ui.report.decisionReadyEvidence")}
            </HelpTooltip>
            <Button color="orange" onClick={() => onDecide("exception")}>
              {t("ui.review.exception")}
            </Button>
            <HelpTooltip label={t("ui.review.exception")}>
              {t("ui.report.requiredReviewNote")}
            </HelpTooltip>
          </Group>
        </>
      )}
    </section>
  );
}

export function DeleteRunButton({
  run,
  onDeleted,
}: {
  run: Run;
  onDeleted: () => void;
}) {
  const { t } = useTranslation();
  const deleteRun = useDeleteRunMutation();
  if (run.status === "running" || run.status === "initializing") return null;

  const remove = async () => {
    if (!window.confirm(t("ui.runs.deleteConfirm"))) return;
    await deleteRun.mutateAsync(run.id);
    onDeleted();
  };

  return (
    <Button
      color="red.9"
      disabled={deleteRun.isPending}
      onClick={() => void remove()}
    >
      {t("ui.runs.delete")}
    </Button>
  );
}

export function StopRunButton({
  run,
  onChanged,
}: {
  run: Run;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const stopRun = useStopRunMutation();
  if (run.status !== "running" && run.status !== "initializing") return null;

  const stop = async () => {
    try {
      setError(null);
      await stopRun.mutateAsync(run.id);
      onChanged();
    } catch (error) {
      setError(String(error));
    }
  };

  return (
    <>
      <Button
        color="red"
        disabled={stopRun.isPending}
        loading={stopRun.isPending}
        onClick={() => void stop()}
      >
        {run.status === "initializing"
          ? t("ui.review.stopStartup")
          : t("ui.review.stopRun")}
      </Button>
      <StopRunFailure error={error} />
      <HelpTooltip label={t("ui.review.stopRun")}>
        {t("ui.report.manualActions")}
      </HelpTooltip>
    </>
  );
}

export function StopRunFailure({ error }: { error: string | null }) {
  return error ? <p role="alert">{error}</p> : null;
}
