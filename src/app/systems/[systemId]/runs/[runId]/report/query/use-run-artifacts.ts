import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { failureOf } from "../../../../../../../artifact-access/artifact-access";
import {
  artifactRows,
  type ArtifactList,
} from "../../../../../../../components/RunArtifacts/artifact-rows";
import { evidenceQuery } from "../../../../../../queries/runDetails";

/**
 * The artifact rows of the given Runs: one evidence request for each Run.
 * @param runIds the Runs; duplicates and empty ids are skipped
 * @param options see `artifactRows`
 */
export function useRunArtifacts(
  runIds: readonly string[],
  options: {
    flow?: { flowId: string; runId: string };
    elsewhere?: ReadonlySet<string>;
  } = {},
): ArtifactList {
  const ids = [...new Set(runIds.filter(Boolean))];
  const results = useQueries({ queries: ids.map(evidenceQuery) });
  const sources = results.flatMap(({ data }) =>
    data
      ? [
          {
            runId: data.run.id,
            manifest: data.artifact_manifest,
            plan: data.run.plan,
            steps: data.run.steps,
          },
        ]
      : [],
  );
  // The error object is stable across renders, so one failure yields one code and one log line.
  const failedError = results.find((result) => result.isLoadingError)?.error;
  const failed = useMemo(
    () => (failedError ? failureOf(failedError) : null),
    [failedError],
  );
  useEffect(() => {
    if (failed) console.error("Evidence list did not load", failed);
  }, [failed]);
  return {
    rows: artifactRows(sources, {
      ...options,
      complete: sources.length === ids.length,
    }),
    pending: results.some((result) => result.isPending),
    failed,
  };
}
