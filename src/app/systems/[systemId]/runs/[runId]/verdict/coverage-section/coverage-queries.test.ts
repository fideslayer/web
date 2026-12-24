import { describe, expect, it } from "vitest";
import { evidenceCounts, readReviewer } from "./coverage-queries";
import { evidenceInterval } from "../../../../../../queries/runDetails";
import type { Evidence } from "../../../../../../../apiTypes";
import {
  gateStatusKind,
  unfinishedWordOf,
} from "./gate-status/coverage-gate-state";

describe("readReviewer", () => {
  it("returns null when nobody reviewed", () => {
    expect(readReviewer({})).toBeNull();
  });
  it("prefers the registry reviewer kind over the channel", () => {
    const reviewer = readReviewer({
      reviewed_by: "owner-id",
      reviewed_via: "person",
      reviewer_kind: "agent",
      on_behalf_of_name: "Ofek",
      self_approved: true,
    });
    expect(reviewer).toMatchObject({
      reviewer_kind: "agent",
      on_behalf_of_name: "Ofek",
      self_approved: true,
    });
  });
  it("falls back to the channel for older registries", () => {
    const reviewer = readReviewer({ reviewed_by: "x", reviewed_via: "agent" });
    expect(reviewer?.reviewer_kind).toBe("agent");
  });
});

describe("evidenceCounts", () => {
  it("counts artifacts as files and steps with a note as text notes", () => {
    expect(
      evidenceCounts({
        artifact_manifest: [1, 2],
        run: { steps: [{ note: "a" }, {}, { note: "b" }] },
      }),
    ).toEqual({ files: 2, notes: 2 });
  });
});

describe("gateStatusKind", () => {
  it("sorts the gate statuses", () => {
    expect(gateStatusKind(undefined)).toBe("loading");
    expect(gateStatusKind("pending")).toBe("pending");
    expect(gateStatusKind("approved")).toBe("settled");
    expect(gateStatusKind("failed")).toBe("settled");
    expect(gateStatusKind("rejected")).toBe("settled");
    expect(gateStatusKind("not_covered")).toBe("settled");
    expect(gateStatusKind("toString")).toBe("unknown");
    expect(gateStatusKind("something-new")).toBe("unknown");
  });
});

describe("unfinishedWordOf", () => {
  it("shows RUNNING while the run works and PENDING once it waits", () => {
    expect(unfinishedWordOf("initializing")).toBe("running");
    expect(unfinishedWordOf("running")).toBe("running");
    expect(unfinishedWordOf("ready")).toBe("pending");
    expect(unfinishedWordOf("done")).toBe("pending");
  });
  it("returns null for a run status it does not know", () => {
    expect(unfinishedWordOf("mystery")).toBeNull();
    expect(unfinishedWordOf(undefined)).toBeNull();
  });
});

describe("evidenceInterval", () => {
  const evidence = (status: string) => ({ run: { status } }) as Evidence;
  it("re-reads a ready run only while a page waits for it", () => {
    expect(evidenceInterval(evidence("ready"), true)).toBe(10_000);
    expect(evidenceInterval(evidence("ready"))).toBe(false);
    expect(evidenceInterval(evidence("running"))).toBe(2_000);
    expect(evidenceInterval(evidence("done"), true)).toBe(false);
  });
});
