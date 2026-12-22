import { describe, expect, it } from "vitest";
import type { Run } from "../../../../../../api";
import { DEFAULT_SYSTEM_RUN_HISTORY_FILTERS } from "../filters/historyFilterState";
import { filterSystemRuns } from "./runHistory";

function attentionRun(id: string, status: Run["status"]): Run {
  return {
    agent_result: null,
    agent_summary: null,
    archived_at: null,
    blocked_bucket: null,
    confidence: null,
    created_at:
      id === "failed" ? "2026-08-21T10:00:00Z" : "2026-08-20T10:00:00Z",
    environment_key: "production",
    execution_target: null,
    finished_at: null,
    flow_id: "login",
    id,
    report: null,
    report_answers: null,
    review_decision: null,
    review_note: null,
    reviewed_at: null,
    status,
  };
}

describe("attention-needed Run history", () => {
  it("keeps only blocked and failed Runs in the attention-needed queue", () => {
    const runs = [
      attentionRun("ready", "ready"),
      attentionRun("blocked", "blocked"),
      attentionRun("failed", "failed"),
    ];

    expect(
      filterSystemRuns(runs, {
        ...DEFAULT_SYSTEM_RUN_HISTORY_FILTERS,
        attentionOnly: true,
      }),
    ).toEqual([runs[2], runs[1]]);
  });
});
