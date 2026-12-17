import type { ChangeKind } from "./coverage-types";

// Registry draft contract: POST /systems/{id}/miss-reviews. Shapes are snake_case JSON.
export const CHANGE_KINDS: ChangeKind[] = [
  "code",
  "dependencies",
  "look_ui",
  "email",
  "build_deploy",
  "config",
  "docs",
];

export type MissInput = {
  area_kind: ChangeKind;
  description: string;
  repository?: string;
  pr_number?: number;
  head_sha?: string;
};

/** Reads the optional PR field: empty is fine, anything else must be a whole number above zero. */
export function parsePrNumber(value: string): number | null | "invalid" {
  const text = value.trim().replace(/^#/, "");
  if (text === "") return null;
  return /^[1-9]\d*$/.test(text) ? Number(text) : "invalid";
}

type MissCause =
  | "no_flow"
  | "plan_skipped_area"
  | "weak_evidence"
  | "reviewer_passed_without_evidence"
  | "check_blind";

export type MissActionKind =
  "add_flow" | "evidence_rule" | "plan_rule" | "reviewer_rule";

export type MissAction = {
  id: string;
  kind: MissActionKind;
  title: string;
  detail: string;
  state: "offered" | "applied";
};

export type MissAffectedRun = {
  run_id: string;
  pr_number: number | null;
  head_sha: string | null;
  verdict: string;
  cause: MissCause;
};

export type MissReport = {
  id: string;
  system_id: string;
  area_kind: ChangeKind;
  description: string;
  pr_number: number | null;
  head_sha: string | null;
  created_at: string;
  since: string | null;
  cause: MissCause;
  affected_runs: MissAffectedRun[];
  actions: MissAction[];
};

export const MISS_ACTION_KINDS: MissActionKind[] = [
  "add_flow",
  "evidence_rule",
  "plan_rule",
  "reviewer_rule",
];

/** Kinds the registry only stores; nothing enforces them yet (registry#572). Remove a kind here when it is enforced. */
export const UNENFORCED_ACTION_KINDS: MissActionKind[] = [
  "evidence_rule",
  "plan_rule",
  "reviewer_rule",
];

export const isUnenforced = (kind: MissActionKind) =>
  UNENFORCED_ACTION_KINDS.includes(kind);

/** A re-run only makes sense for runs that said Go on a pull request. */
export function rerunnableRuns(report: MissReport): MissAffectedRun[] {
  return report.affected_runs.filter(
    (run) => run.verdict === "go" && run.pr_number !== null,
  );
}
