import { describe, expect, it } from "vitest";
import { metadataColumns, type MetadataEvidence } from "./run-metadata-columns";

const fullEvidence: MetadataEvidence = {
  run: {
    id: "run_1",
    flow_id: "flow_1",
    status: "done",
    trigger: "manual",
    execution_target: "remote",
    environment: { key: "staging", system_id: "sys_1" },
    created_at: "2026-12-15T10:00:00Z",
    finished_at: "2026-12-15T10:05:00Z",
    agent_result: 0.8,
    review_decision: "pass",
    reviewed_at: "2026-12-15T10:06:00Z",
  },
  logs: ["line one", "line two"],
  artifact_manifest: [
    { kind: "screenshot", content_type: "image/png" },
    { kind: "screenshot", content_type: "image/png" },
    { kind: "video", content_type: "video/webm" },
  ],
  started_display_name: "Ofek",
};

// Day, month and time of day (with seconds); the zone depends on the machine.
const DATE_TIME: unknown = expect.stringMatching(
  /^\d{2} Dec \d{2}:\d{2}:\d{2}$/,
);

describe("metadataColumns", () => {
  it("returns every row the API filled", () => {
    const columns = metadataColumns(fullEvidence, "en", "Ofek's Agent");
    expect(columns.run).toEqual([
      { labelKey: "ui.runMetadata.row.runId", value: "run_1" },
      { labelKey: "ui.runMetadata.row.status", value: "done" },
      { labelKey: "ui.runMetadata.row.flow", value: "flow_1" },
      { labelKey: "ui.runMetadata.row.environment", value: "staging" },
      { labelKey: "ui.runMetadata.row.executionTarget", value: "remote" },
      { labelKey: "ui.runMetadata.row.trigger", value: "manual" },
      { labelKey: "ui.runMetadata.row.createdBy", value: "Ofek" },
    ]);
    expect(columns.timingAndCost).toEqual([
      { labelKey: "ui.runMetadata.row.created", value: DATE_TIME },
      { labelKey: "ui.runMetadata.row.finished", value: DATE_TIME },
      { labelKey: "ui.runMetadata.row.runTime", value: "5m 00s" },
    ]);
    expect(columns.evidenceAndReview).toEqual([
      {
        labelKey: "ui.runMetadata.row.artifacts",
        value: "screenshot 2, video 1",
      },
      { labelKey: "ui.runMetadata.row.video", value: "1" },
      { labelKey: "ui.runMetadata.row.logLines", value: "2" },
      { labelKey: "ui.runMetadata.row.agentResult", value: "0.8" },
      { labelKey: "ui.runMetadata.row.reviewedBy", value: "Ofek's Agent" },
      { labelKey: "ui.runMetadata.row.reviewDecision", value: "pass" },
      { labelKey: "ui.runMetadata.row.reviewedAt", value: DATE_TIME },
    ]);
  });

  it("skips null, undefined and empty values but keeps zero", () => {
    const columns = metadataColumns(
      {
        run: {
          id: "run_2",
          flow_id: "flow_2",
          status: "running",
          trigger: "manual",
          environment: null,
          execution_target: null,
          created_at: "2026-12-15T11:00:00Z",
          finished_at: null,
          agent_result: 0,
          review_decision: null,
          reviewed_at: "",
        },
        logs: [],
        artifact_manifest: [],
        started_display_name: null,
      },
      "en",
      null,
    );
    expect(columns.run.map((row) => row.labelKey)).toEqual([
      "ui.runMetadata.row.runId",
      "ui.runMetadata.row.status",
      "ui.runMetadata.row.flow",
      "ui.runMetadata.row.trigger",
    ]);
    expect(columns.timingAndCost).toEqual([
      { labelKey: "ui.runMetadata.row.created", value: DATE_TIME },
    ]);
    expect(columns.evidenceAndReview).toEqual([
      { labelKey: "ui.runMetadata.row.video", value: "0" },
      { labelKey: "ui.runMetadata.row.logLines", value: "0" },
      { labelKey: "ui.runMetadata.row.agentResult", value: "0" },
    ]);
  });

  it("formats times for he, leaves unparseable times and skips a missing run time", () => {
    const he = metadataColumns(fullEvidence, "he", null).timingAndCost;
    expect(he[0]?.value).not.toContain("Dec");
    const odd = metadataColumns(
      {
        run: { ...fullEvidence.run, created_at: "soon", finished_at: null },
        logs: [],
        artifact_manifest: [],
      },
      "en",
      null,
    );
    expect(odd.timingAndCost).toEqual([
      { labelKey: "ui.runMetadata.row.created", value: "soon" },
    ]);
  });

  it("returns empty columns when there is no evidence", () => {
    expect(metadataColumns(undefined, "en", null)).toEqual({
      run: [],
      timingAndCost: [],
      evidenceAndReview: [],
    });
  });
});
