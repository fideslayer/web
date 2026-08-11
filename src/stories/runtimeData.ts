import type { Evidence } from "../apiTypes";

export const runtimeFailure: NonNullable<
  NonNullable<Evidence["manager"]["last_result"]>["failure"]
> = {
  category: "browser",
  reason: "Browser context closed before the trace could be finalized.",
  browser_trace_reason:
    "The container stopped while Playwright was collecting trace.zip.",
  evidence: "agent.log:44",
};
