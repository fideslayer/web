import { useQueries } from "@tanstack/react-query";
import {
  artifactRows,
  type ArtifactRow,
} from "../../../../../../../components/RunArtifacts/artifact-rows";
import { evidenceQuery } from "../../../../../../queries/runDetails";

/**
 * The artifact rows of the Runs of a report: one evidence request for each Run.
 * @param runIds the Runs; duplicates and empty ids are skipped
 * @param flow the flow of a flow page
 */
export function useRunArtifacts(
  runIds: readonly string[],
  flow?: { flowId: string; runId: string },
): ArtifactRow[] {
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
  return artifactRows(sources, {
    flow,
    complete: sources.length === ids.length,
  });
}
