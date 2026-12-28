import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  failureOf,
  logArtifactFailure,
} from "../../../../../../../artifact-access/artifact-access";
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
  // One failure for each failed Run. The key changes only when a Run starts or stops failing, so each
  // failure is logged once, and the log holds every failed Run, not only the first.
  const failureKey = results
    .map((result) => (result.isLoadingError ? result.errorUpdatedAt : 0))
    .join(",");
  const failures = useMemo(
    () =>
      results.flatMap((result) =>
        result.isLoadingError && result.error ? [failureOf(result.error)] : [],
      ),
    [failureKey],
  );
  useEffect(() => {
    for (const failure of failures) logArtifactFailure(failure);
  }, [failures]);
  return {
    rows: artifactRows(sources, {
      ...options,
      complete: sources.length === ids.length,
    }),
    pending: results.some((result) => result.isPending),
    failed: failures[0] ?? null,
  };
}
