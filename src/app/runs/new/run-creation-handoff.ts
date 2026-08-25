import type { Run } from "../../../api";
import { APP_PATHS, type AppPath } from "../../paths";

export function runCreationHandoffPath(
  runs: readonly Pick<Run, "id">[],
): AppPath {
  return runs.length === 1
    ? APP_PATHS.run(runs[0].id)
    : APP_PATHS.releaseReview;
}
