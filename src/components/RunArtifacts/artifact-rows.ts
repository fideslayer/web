import type { ArtifactReference, RunStepResult } from "../../apiTypes";
import type { PlannedArtifact, RunPlan } from "../../coverage/plan-types";
import type { ArtifactFailure } from "../../artifact-access/artifact-access";

/** What one Run recorded and planned. */
export type ArtifactSource = {
  runId: string;
  manifest: readonly ArtifactReference[];
  plan?: RunPlan | null;
  steps?: readonly RunStepResult[] | null;
};

export type ArtifactRow = {
  key: string;
  title: string;
  stepKey: string | null;
  /** Null when a planned file is missing. */
  artifact: ArtifactReference | null;
};

/** The rows to show, and whether more are still loading or did not load. */
export type ArtifactList = {
  rows: readonly ArtifactRow[];
  pending?: boolean;
  failed?: ArtifactFailure | null;
};

type Planned = PlannedArtifact & { flowId: string | null; runId: string };
type File = { runId: string; artifact: ArtifactReference; stepKey?: string };

// The registry always lists these. Without bytes they are not evidence of the Run.
const VIRTUAL = new Set(["report", "evidence_bundle", "artifact_manifest"]);

function recordedFiles(sources: readonly ArtifactSource[]): File[] {
  return sources.flatMap(({ runId, manifest, steps }) =>
    manifest
      .filter((artifact) => artifact.url || !VIRTUAL.has(artifact.kind))
      .map((artifact) => ({
        runId,
        artifact,
        stepKey:
          artifact.step_keys?.[0] ??
          steps?.find(
            (step) => artifact.url && step.evidence?.includes(artifact.url),
          )?.key,
      })),
  );
}

function plannedFiles(sources: readonly ArtifactSource[]): Planned[] {
  const all = sources.flatMap(({ runId, plan }) =>
    (plan?.areas ?? []).flatMap((area) =>
      (area.artifacts ?? []).map((planned) => ({
        ...planned,
        flowId: area.flow_id,
        runId,
      })),
    ),
  );
  return [
    ...new Map(all.map((planned) => [plannedKey(planned), planned])).values(),
  ];
}

function plannedKey({ flowId, kind, title, step_key }: Planned): string {
  return JSON.stringify([flowId, kind, title, step_key]);
}

/** The label is the planned title. The flow and step of the file, when sent, decide between equal titles. */
function matchFile(planned: Planned, free: Set<File>): File | undefined {
  const rank = ({ artifact, runId }: File) =>
    (artifact.step_keys?.includes(planned.step_key) ? 4 : 0) +
    (runId === planned.runId ? 2 : 0) +
    (artifact.kind === planned.kind ? 1 : 0);
  return [...free]
    .filter(({ artifact, runId }) => {
      if (!artifact.url || artifact.label !== planned.title) return false;
      // Without a flow id, a title can only be trusted inside the Run that planned it.
      if (!artifact.flow_id || !planned.flowId) return runId === planned.runId;
      return artifact.flow_id === planned.flowId;
    })
    .sort((a, b) => rank(b) - rank(a))[0];
}

/**
 * The rows of the artifact list: planned files first (missing ones included), then the other files.
 * @param sources the Runs of the report
 * @param options `flow` keeps the planned files of one flow and the other files of its Run;
 * `complete` is false while a Run is not loaded, so nothing is called missing;
 * `elsewhere` holds the flows that other Runs report, so their files are not missing here
 */
export function artifactRows(
  sources: readonly ArtifactSource[],
  options: {
    flow?: { flowId: string; runId: string };
    complete?: boolean;
    elsewhere?: ReadonlySet<string>;
  } = {},
): ArtifactRow[] {
  const { flow, complete = true, elsewhere } = options;
  const free = new Set(recordedFiles(sources));
  const rows: ArtifactRow[] = [];
  // Every planned file takes its match first, so a flow page never shows the file of another flow.
  for (const planned of plannedFiles(sources)) {
    const file = matchFile(planned, free);
    if (file) free.delete(file);
    if (flow && planned.flowId !== flow.flowId) continue;
    if (!file && !complete) continue;
    if (!file && elsewhere?.has(planned.flowId ?? "")) continue;
    rows.push({
      key: plannedKey(planned),
      title: planned.title,
      stepKey: planned.step_key,
      artifact: file?.artifact ?? null,
    });
  }
  [...free]
    .filter((file) => !flow || file.runId === flow.runId)
    .forEach(({ runId, artifact, stepKey }, index) => {
      rows.push({
        key: JSON.stringify([runId, artifact.artifact_id, index]),
        title: artifact.label,
        stepKey: stepKey ?? null,
        artifact,
      });
    });
  return rows;
}
