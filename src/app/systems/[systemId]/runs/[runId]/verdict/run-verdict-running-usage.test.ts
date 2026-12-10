import { describe, expect, it } from "vitest";
import type { Evidence } from "../../../../../../apiTypes";
import { runningFacts } from "./run-verdict-state";

describe("runningFacts usage", () => {
  it("passes the self-reported usage through", () => {
    const evidence = {
      run: {
        created_at: "2026-12-10T09:14:02Z",
        usage: { tool_calls: 37, tokens: 48200 },
      },
      run_timeline: [],
      logs: [],
    } as unknown as Evidence;
    const facts = runningFacts(evidence, new Date("2026-12-10T09:15:14Z"));
    expect(facts.usage).toEqual({ tool_calls: 37, tokens: 48200 });
  });
});
