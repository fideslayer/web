export interface ArtifactReference {
  artifact_id: string;
  kind: string;
  label: string;
  requirement: "required" | "conditional" | "optional";
  purpose: "review" | "debug";
  status: "ready" | "warning" | "blocked" | "missing";
  object_key: string | null;
  content_type: string | null;
  url: string | null;
  retention_status: "retained" | "manually_removed" | "missing";
  reason: string | null;
  cited_by: string[];
}
