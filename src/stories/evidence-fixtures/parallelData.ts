import type { Evidence } from "../../apiTypes";

export const parallelism: Evidence["parallelism"] = {
  agent_policy: {
    requested_agent_count: 2,
    effective_agent_count: 2,
    roles: [
      {
        agent_run_id: "run-done-primary_path",
        role: "primary_path",
        mission: "Execute the core happy path and capture release evidence.",
      },
      {
        agent_run_id: "run-done-challenge_edge",
        role: "challenge_edge",
        mission:
          "Probe obvious regressions, edge states, and contradictory evidence.",
      },
    ],
    parallelism_status: "complete",
    degraded_reason: null,
  },
  agent_outcomes: [
    {
      agent_run_id: "run-done-primary_path",
      role: "primary_path",
      status: "done",
      verdict: "passed",
      summary: "Login reached the dashboard with account data visible.",
      evidence_refs: ["screenshot:dashboard"],
      degraded_reason: null,
    },
    {
      agent_run_id: "run-done-challenge_edge",
      role: "challenge_edge",
      status: "done",
      verdict: "passed",
      summary: "No obvious login edge regression was found.",
      evidence_refs: ["trace:full"],
      degraded_reason: null,
    },
  ],
  merge_notes: [],
  parallelism_status: "complete",
};

export const parentReview: Evidence["parent_review"] = {
  verdict: "pass",
  recommended_action: "no_action",
  summary:
    "2 child agents merged. Login reached the dashboard with account data visible.",
  agent_outcomes: parallelism.agent_outcomes,
  merge_notes: [],
};
