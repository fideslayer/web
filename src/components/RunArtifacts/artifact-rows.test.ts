import { describe, expect, it } from "vitest";
import type { ArtifactReference } from "../../apiTypes";
import type { PlannedArtifact, RunPlan } from "../../coverage/plan-types";
import { artifactRows } from "./artifact-rows";

function file(
  label: string,
  extra: Partial<ArtifactReference> = {},
): ArtifactReference {
  return {
    artifact_id: label,
    cited_by: [],
    content_type: "image/png",
    kind: "screenshot",
    label,
    object_key: null,
    purpose: "review",
    reason: null,
    requirement: "optional",
    retention_status: "retained",
    status: "ready",
    url: `/artifacts/${label}.png`,
    ...extra,
  };
}

function plan(flowId: string, ...artifacts: PlannedArtifact[]): RunPlan {
  return {
    status: "approved",
    approved_by_kind: "agent",
    created_at: "2026-12-26T00:00:00Z",
    areas: [
      {
        id: flowId,
        kind: "code",
        title: flowId,
        files: [],
        flow_id: flowId,
        flow_name: flowId,
        decision: "covered",
        not_applicable_reason: null,
        proposed_flow: null,
        artifacts,
      },
    ],
  };
}

const summary: PlannedArtifact = {
  step_key: "save",
  kind: "test_summary",
  title: "Test summary",
};

describe("artifactRows", () => {
  it("labels a planned file with its step, marks an absent one as missing, and shows an unplanned one", () => {
    const rows = artifactRows([
      {
        runId: "r1",
        manifest: [file("Home")],
        plan: plan(
          "a",
          { step_key: "open", kind: "screenshot", title: "Home" },
          summary,
        ),
      },
      { runId: "r2", manifest: [file("Shot")], plan: null },
    ]);
    expect(rows.map((r) => [r.title, r.stepKey, r.artifact?.url])).toEqual([
      ["Home", "open", "/artifacts/Home.png"],
      ["Test summary", "save", undefined],
      ["Shot", null, "/artifacts/Shot.png"],
    ]);
  });

  it("does not call a file missing while a run is still loading", () => {
    const sources = [{ runId: "r1", manifest: [], plan: plan("a", summary) }];
    expect(artifactRows(sources, { complete: false })).toEqual([]);
  });

  it("does not call a file of another Run's flow missing", () => {
    const sources = [{ runId: "r1", manifest: [], plan: plan("a", summary) }];
    const elsewhere = new Set(["a"]);

    expect(artifactRows(sources, { elsewhere })).toEqual([]);
  });

  it("keeps equal titles of two flows apart", () => {
    const sources = [
      { runId: "r1", manifest: [], plan: plan("a", summary) },
      {
        runId: "r2",
        manifest: [file("Test summary", { artifact_id: "of-b" })],
        plan: plan("b", summary),
      },
    ];
    const of = (flowId: string, runId: string) =>
      artifactRows(sources, { flow: { flowId, runId } }).map(
        (r) => r.artifact?.artifact_id ?? null,
      );
    expect(of("a", "r1")).toEqual([null]);
    expect(of("b", "r2")).toEqual(["of-b"]);
  });

  it("matches by flow and step when the registry sends them, across runs", () => {
    const manifest = [
      file("Test summary", {
        artifact_id: "other-step",
        flow_id: "a",
        step_keys: ["open"],
      }),
      file("Test summary", {
        artifact_id: "this-step",
        flow_id: "a",
        step_keys: ["save"],
      }),
    ];
    const [first] = artifactRows([
      { runId: "report", manifest: [], plan: plan("a", summary) },
      { runId: "r1", manifest },
    ]);
    expect(first.artifact?.artifact_id).toBe("this-step");
  });

  it("drops the registry entries without bytes and finds a step from the run evidence", () => {
    const rows = artifactRows([
      {
        runId: "r1",
        manifest: [
          file("Report", { kind: "report", url: null }),
          file("Agent log", { kind: "log", url: null }),
          file("extra"),
        ],
        steps: [
          {
            key: "pay",
            status: "failed",
            evidence: ["/artifacts/extra.png"],
          },
        ],
      },
    ]);
    expect(rows.map((r) => [r.title, r.stepKey])).toEqual([
      ["Agent log", null],
      ["extra", "pay"],
    ]);
  });
});
