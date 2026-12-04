import { useArchiveRunMutation } from "../../app/queries/runDetails";
import { useTranslation } from "../../i18n";

export function ArchiveRunButton({
  archived,
  onChanged,
  onError,
  runId,
}: {
  archived: boolean;
  onChanged: () => void;
  onError: (error: unknown) => void;
  runId: string;
}) {
  const { t } = useTranslation();
  const archiveRun = useArchiveRunMutation();
  const setArchived = async () => {
    try {
      await archiveRun.mutateAsync({ archive: !archived, runId });
      await onChanged();
    } catch (error) {
      onError(error);
    }
  };

  return (
    <button
      aria-label={t("ui.report.manualActions")}
      className="secondary"
      disabled={archiveRun.isPending}
      onClick={() => void setArchived()}
    >
      {archived ? t("ui.report.rerun") : t("ui.report.manualActions")}
    </button>
  );
}
