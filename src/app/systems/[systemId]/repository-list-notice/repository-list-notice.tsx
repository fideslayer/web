import { useRunVerdictText } from "../runs/[runId]/verdict/run-verdict-state";
import { useRepositoryId } from "../repository-id/use-system-repository-id";

/** Notice for a failed repository list. The page still sends its requests, without repository_id. */
export function RepositoryListNotice({ systemId }: { systemId: string }) {
  const t = useRunVerdictText();
  const { failed } = useRepositoryId(systemId);
  if (!failed) return null;
  return (
    <p className="run-verdict-subtitle" role="status">
      {t("ui.runVerdict.repositoryListFailed")}
    </p>
  );
}
