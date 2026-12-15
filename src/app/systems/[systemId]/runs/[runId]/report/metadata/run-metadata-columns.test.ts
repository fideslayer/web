import { describe, expect, it } from "vitest";
import type { Evidence } from "../../../../../../../api";
import { metadataColumns } from "./run-metadata-columns";

const fullEvidence = {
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
  reviewed_display_name: "Reviewer",
} as unknown as Evidence;

describe("metadataColumns", () => {
  it("returns every row the API filled", () => {
    const columns = metadataColumns(fullEvidence);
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
      { labelKey: "ui.runMetadata.row.created", value: "2026-12-15T10:00:00Z" },
      {
        labelKey: "ui.runMetadata.row.finished",
        value: "2026-12-15T10:05:00Z",
      },
    ]);
    expect(columns.evidenceAndReview).toEqual([
      {
        labelKey: "ui.runMetadata.row.artifacts",
        value: "screenshot 2, video 1",
      },
      { labelKey: "ui.runMetadata.row.video", value: "1" },
      { labelKey: "ui.runMetadata.row.logLines", value: "2" },
      { labelKey: "ui.runMetadata.row.agentResult", value: "0.8" },
      { labelKey: "ui.runMetadata.row.reviewedBy", value: "Reviewer" },
      { labelKey: "ui.runMetadata.row.reviewDecision", value: "pass" },
      {
        labelKey: "ui.runMetadata.row.reviewedAt",
        value: "2026-12-15T10:06:00Z",
      },
    ]);
  });

  it("skips null, undefined and empty values but keeps zero", () => {
    const columns = metadataColumns({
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
    } as unknown as Evidence);
    expect(columns.run.map((row) => row.labelKey)).toEqual([
      "ui.runMetadata.row.runId",
      "ui.runMetadata.row.status",
      "ui.runMetadata.row.flow",
      "ui.runMetadata.row.trigger",
    ]);
    expect(columns.timingAndCost).toEqual([
      { labelKey: "ui.runMetadata.row.created", value: "2026-12-15T11:00:00Z" },
    ]);
    expect(columns.evidenceAndReview).toEqual([
      { labelKey: "ui.runMetadata.row.agentResult", value: "0" },
    ]);
  });

  it("returns empty columns when there is no evidence", () => {
    expect(metadataColumns(undefined)).toEqual({
      run: [],
      timingAndCost: [],
      evidenceAndReview: [],
    });
  });
});
