import type { ArtifactFailure } from "../../artifact-access/artifact-access";
import { useRunArtifactsText } from "../RunArtifacts/run-artifacts.translation";

/**
 * The cause of a failed file or list, and the trace code the log also holds.
 * @param props the failure
 * @returns the cause line and the trace code line
 */
export function ArtifactFailureNote({ failure }: { failure: ArtifactFailure }) {
  const t = useRunArtifactsText();
  return (
    <>
      <p>{t(`ui.runArtifacts.cause.${failure.reason}` as const)}</p>
      <p>{t("ui.runArtifacts.happy")}</p>
      <p>{t("ui.runArtifacts.traceCode", failure.traceCode)}</p>
    </>
  );
}
