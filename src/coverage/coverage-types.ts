// Registry contract for trustworthy verdicts (registry epic fa8c89ee). Shapes are snake_case JSON.
export type ChangeKind =
  | "code"
  | "dependencies"
  | "look_ui"
  | "email"
  | "build_deploy"
  | "config"
  | "docs";

export type EvidenceStrength = "strong" | "standard" | "weaker";
export type CoverageStatus =
  "checked" | "not_checked" | "failed" | "not_applicable";

/** One changed area of a pull request and the check that covers it (GET pr-validation `coverage`). */
export type CoverageItem = {
  area_id: string;
  kind: ChangeKind;
  title: string;
  files: string[];
  flow_id: string | null;
  /** Flow name that checked the area; null when nothing did. */
  checker: string | null;
  status: CoverageStatus;
  run_id: string | null;
  evidence_refs: string[];
  evidence_strength: EvidenceStrength | null;
};

/** Reviewer fields flattened on run responses. */
export type Reviewer = {
  reviewer_kind: "agent" | "human";
  reviewed_display_name: string | null;
  on_behalf_of_name: string | null;
  /** The registry holds an owner id, even when it sends no name. */
  owner_known: boolean;
  /** The signed-in viewer is the owner, and the registry sent no name. */
  owner_is_viewer: boolean;
  self_approved: boolean;
};

export type CoverageSummary = {
  state: "go" | "no-go";
  total: number;
  /** Areas that need a run: not checked or failed. */
  open: CoverageItem[];
  notChecked: number;
  failed: number;
};

/** Go only when every changed area is checked or marked not applicable. */
export function summarizeCoverage(items: CoverageItem[]): CoverageSummary {
  const open = items.filter(
    (item) => item.status === "not_checked" || item.status === "failed",
  );
  return {
    state: items.length > 0 && open.length === 0 ? "go" : "no-go",
    total: items.length,
    open,
    notChecked: items.filter((item) => item.status === "not_checked").length,
    failed: items.filter((item) => item.status === "failed").length,
  };
}
