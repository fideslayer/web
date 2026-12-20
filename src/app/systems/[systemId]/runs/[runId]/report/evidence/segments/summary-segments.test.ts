import { describe, expect, it } from "vitest";
import type { AgentSummarySpan } from "../../../../../../../../apiTypes";
import { summarySegments } from "./summary-segments";

const spans: AgentSummarySpan[] = [
  {
    text: "Intro banner hidden",
    flow_id: "onboarding",
    evidence: [{ kind: "step", step_key: "03" }],
  },
  { text: " and sign-in worked.", flow_id: null, evidence: [] },
];

const spanWithoutEvidence: AgentSummarySpan = { text: "Done." };

describe("summarySegments", () => {
  it("returns plain text when the spans are absent or empty", () => {
    expect(summarySegments("All green.", undefined)).toEqual([
      { text: "All green." },
    ]);
    expect(summarySegments("All green.", [])).toEqual([{ text: "All green." }]);
    expect(summarySegments("", null)).toEqual([]);
  });

  it("returns one segment per span when the spans form the summary", () => {
    const segments = summarySegments(
      "Intro banner hidden and sign-in worked.",
      spans,
    );

    expect(segments.map((segment) => segment.text)).toEqual([
      "Intro banner hidden",
      " and sign-in worked.",
    ]);
    expect(segments[0].span).toBe(spans[0]);
  });

  it("marks a span failed when its flow failed", () => {
    const segments = summarySegments(
      "Intro banner hidden and sign-in worked.",
      spans,
      ["onboarding"],
    );

    expect(segments[0].failed).toBe(true);
    expect(segments[1].failed).toBe(false);
  });

  it("keeps a span without evidence as a plain segment", () => {
    const segments = summarySegments(
      "Done.",
      [spanWithoutEvidence],
      ["onboarding"],
    );

    expect(segments).toEqual([
      { text: "Done.", span: spanWithoutEvidence, failed: false },
    ]);
    expect(segments[0].span?.evidence).toBeUndefined();
  });

  it("keeps plain text when the spans do not form the summary", () => {
    expect(summarySegments("Suite summary.", spans, ["onboarding"])).toEqual([
      { text: "Suite summary." },
    ]);
  });
});
