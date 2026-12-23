import type { Run } from "../../../../api";
import { APP_PATHS } from "../../../paths";
import { systemRunDetailPath } from "../../../systems/[systemId]/runs/runNavigation";

type RunCreationHandoffContext = {
  systemId: string | undefined;
  workspaceName: string | undefined;
};

export function runCreationHandoffPath(
  runs: readonly Pick<Run, "id">[],
  context?: RunCreationHandoffContext,
): string {
  if (runs.length === 1 && context?.systemId) {
    return systemRunDetailPath(
      context.workspaceName,
      context.systemId,
      runs[0].id,
    );
  }

  return runs.length === 1
    ? APP_PATHS.run(runs[0].id)
    : APP_PATHS.releaseReview;
}
