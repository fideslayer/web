import { useEffect } from "react";
import { useQueries } from "@tanstack/react-query";
import { ApiError } from "../../../../../../../api-client/apiClient";
import {
  causeOfStatus,
  type ArtifactFailure,
} from "../../../../../../../artifact-access/artifact-access";
import {
  artifactRows,
  type ArtifactList,
} from "../../../../../../../components/RunArtifacts/artifact-rows";
import {
  newTraceCode,
  registryTraceId,
} from "../../../../../../../observability/trace-code";
import { evidenceQuery } from "../../../../../../queries/runDetails";

// One code per failed request, so the screen and the log show the same value.
const traceCodes = new WeakMap<object, string>();

function listFailure(error: unknown): ArtifactFailure {
  if (error instanceof ApiError) {
    return {
      reason: causeOfStatus(error.status),
      traceCode: registryTraceId(error.body) ?? localCode(error),
    };
  }
  return { reason: "network", traceCode: localCode(error) };
}

function localCode(error: unknown): string {
  if (typeof error !== "object" || error === null) return newTraceCode();
  let code = traceCodes.get(error);
  if (!code) {
    code = newTraceCode();
    traceCodes.set(error, code);
  }
  return code;
}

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
  // The error object is stable across renders, so the log runs once per failure.
  const failedError = results.find((result) => result.isLoadingError)?.error;
  useEffect(() => {
    if (failedError)
      console.error("Evidence list did not load", listFailure(failedError));
  }, [failedError]);
  return {
    rows: artifactRows(sources, {
      ...options,
      complete: sources.length === ids.length,
    }),
    pending: results.some((result) => result.isPending),
    failed: failedError ? listFailure(failedError) : null,
  };
}
