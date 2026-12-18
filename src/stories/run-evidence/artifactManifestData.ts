import type { ArtifactReference, ManagerRuntimeArtifact } from "../../apiTypes";

export function artifactManifest(
  artifacts: ManagerRuntimeArtifact[],
): ArtifactReference[] {
  return artifacts.map((artifact) => ({
    artifact_id: `run-done-${artifact.name}`,
    kind: artifact.kind,
    label: artifact.name,
    requirement: artifact.kind === "trace" ? "optional" : "conditional",
    purpose: artifact.kind === "trace" ? "debug" : "review",
    status: "ready",
    object_key: `runs/run-done/${artifact.name}`,
    content_type: artifact.content_type,
    url: artifact.url ?? null,
    retention_status: "retained",
    reason: null,
    cited_by: [],
  }));
}
