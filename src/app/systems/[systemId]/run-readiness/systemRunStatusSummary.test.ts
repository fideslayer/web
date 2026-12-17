import { describe, expect, it } from "vitest";
import type { Flow, Run } from "../../../../api";
import { systemRunStatusSummary } from "./systemRunStatusSummary";

const flows: Flow[] = [
  {
    id: "checkout-flow",
    name: "Checkout",
    system_id: "storefront",
    instructions: "Check checkout",
    report_ids: [],
    created_at: "2026-08-01T00:00:00Z",
  },
  {
    id: "billing-flow",
    name: "Billing",
    system_id: "payments",
    instructions: "Check billing",
    report_ids: [],
    created_at: "2026-08-01T00:00:00Z",
  },
];

function run(id: string, flowId: string, status: Run["status"]): Run {
  return {
    id,
    flow_id: flowId,
    status,
    created_at: "2026-08-02T00:00:00Z",
    agent_result: null,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    environment_key: null,
    execution_target: null,
    finished_at: null,
    report: null,
    report_answers: null,
    review_decision: null,
    review_note: null,
    reviewed_at: null,
  };
}

describe("systemRunStatusSummary", () => {
  it("separates active and attention-needed Runs for the selected System", () => {
    expect(
      systemRunStatusSummary(
        flows,
        [
          run("ready", "checkout-flow", "ready"),
          run("running", "checkout-flow", "running"),
          run("blocked", "checkout-flow", "blocked"),
          run("failed", "checkout-flow", "failed"),
          run("done", "checkout-flow", "done"),
          run("other-system", "billing-flow", "failed"),
        ],
        "storefront",
      ),
    ).toEqual({ activeCount: 2, attentionCount: 2 });
  });

  it("returns no actionable counts when the System has only completed Runs", () => {
    expect(
      systemRunStatusSummary(
        flows,
        [run("done", "checkout-flow", "done")],
        "storefront",
      ),
    ).toEqual({ activeCount: 0, attentionCount: 0 });
  });
});
