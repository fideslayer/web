// A file the test must produce. Its title is the label of the uploaded artifact.
export type PlannedArtifact = {
  step_key: string;
  kind: "screenshot" | "video" | "build_log" | "test_summary";
  title: string;
};

// Registry contract: Run.plan. Null means the agent has not saved a plan yet (PLANNING).
export type PlanArea = {
  id: string;
  kind: string;
  title: string;
  files: string[];
  flow_id: string | null;
  flow_name: string | null;
  decision: "covered" | "uncovered" | "not_applicable";
  not_applicable_reason: string | null;
  proposed_flow: {
    flow_id: string;
    name: string;
    state: "draft" | "accepted";
  } | null;
  /** Absent on a registry without planned artifacts. */
  artifacts?: PlannedArtifact[];
};

export type RunPlan = {
  status: "planning" | "approved";
  approved_by_kind: "agent" | "human" | null;
  created_at: string;
  areas: PlanArea[];
};
