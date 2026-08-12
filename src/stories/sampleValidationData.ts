import type { Validation } from "../apiTypes";

export const validations: Validation[] = [
  {
    id: "validation-preview-1",
    change_context: { kind: "manual", summary: "Checkout release candidate" },
    environment_key: "staging",
    flow_ids: ["flow-checkout", "flow-login"],
    report_ids: ["report-checkout"],
    run_ids: ["run-running", "run-done"],
    status: "running",
    synthesis: {
      summary:
        "Agent synthesis prepared a full Validation Report from 2 Flow Run reports across 2 selected flows.",
      run_report_count: 2,
      flow_count: 2,
      conclusions: [
        "run-done: Login flow reached the dashboard and loaded account data.",
      ],
      blockers: [],
      gaps: ["run-running: missing Flow Run report evidence"],
      open_questions: ["What evidence is still needed for run-running?"],
      evidence_matrix: [
        {
          flow_id: "flow-login",
          run_id: "run-done",
          requirement: "dashboard screenshot",
          status: "satisfied",
          evidence_refs: ["screenshot:dashboard"],
        },
        {
          flow_id: "flow-checkout",
          run_id: "run-running",
          requirement: "receipt screenshot",
          status: "missing",
          evidence_refs: [],
        },
      ],
    },
    created_at: "2026-07-26T09:09:00Z",
    updated_at: "2026-07-26T09:20:00Z",
  },
];
