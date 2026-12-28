import { describe, expect, it } from "vitest";
import type { Evidence } from "../../../api";
import { evidence } from "../../../stories/sampleData";
import {
  apiOnlyArtifactSummary,
  partialArtifactSummary,
} from "../../../stories/evidence-fixtures/artifactSummaries";
import {
  deriveEvidenceReadiness,
  deriveReportResultState,
} from "../reportResult";

function withSummary(artifact_summary: Evidence["artifact_summary"]): Evidence {
  return { ...evidence, artifact_summary };
}

describe("deriveReportResultState", () => {
  it("does not mark an API-only report as evidence_incomplete", () => {
    const state = deriveReportResultState(withSummary(apiOnlyArtifactSummary));

    expect(state).not.toBe("evidence_incomplete");
  });

  it("still marks a browser flow with a missing required slot as evidence_incomplete", () => {
    const state = deriveReportResultState({
      ...withSummary(partialArtifactSummary("Browser run produced no trace.")),
      run: { ...evidence.run, review_decision: null },
    });

    expect(state).toBe("evidence_incomplete");
  });
});

describe("deriveEvidenceReadiness", () => {
  it("omits not_applicable slots from the readiness list", () => {
    const keys = deriveEvidenceReadiness(
      withSummary(apiOnlyArtifactSummary),
    ).map((item) => item.key);

    expect(keys).not.toContain("playwright-trace");
    expect(keys).not.toContain("screenshot");
    expect(keys).toContain("trace");
    expect(keys).toContain("log");
  });
});
