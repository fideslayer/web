import { describe, expect, it } from "vitest";
import type { Flow, Run } from "../../../../api";
import { latestSystemRun } from "./systemLatestRun";

const flows: Flow[] = [
  {
    id: "storefront-flow",
    name: "Storefront",
    system_id: "storefront",
    instructions: "Check storefront",
    report_ids: [],
    created_at: "2026-08-01T00:00:00Z",
  },
  {
    id: "payments-flow",
    name: "Payments",
    system_id: "payments",
    instructions: "Check payments",
    report_ids: [],
    created_at: "2026-08-01T00:00:00Z",
  },
];

function run(id: string, flowId: string, createdAt: string): Run {
  return {
    id,
    flow_id: flowId,
    status: "done",
    created_at: createdAt,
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

describe("latestSystemRun", () => {
  it("returns the newest Run belonging to the selected System", () => {
    const latest = latestSystemRun(
      flows,
      [
        run("older-storefront", "storefront-flow", "2026-08-20T10:00:00Z"),
        run("newer-payments", "payments-flow", "2026-08-21T10:00:00Z"),
        run("newer-storefront", "storefront-flow", "2026-08-22T10:00:00Z"),
      ],
      "storefront",
    );

    expect(latest?.id).toBe("newer-storefront");
  });

  it("returns no summary when the System has not recorded a Run", () => {
    expect(
      latestSystemRun(
        flows,
        [run("payments-run", "payments-flow", "2026-08-22T10:00:00Z")],
        "storefront",
      ),
    ).toBeUndefined();
  });
});
