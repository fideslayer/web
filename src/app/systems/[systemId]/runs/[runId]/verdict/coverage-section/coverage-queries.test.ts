import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import {
  ApiError,
  requestApi,
} from "../../../../../../../api-client/apiClient";
import {
  GateForbidden,
  coverageQueryOptions,
  evidenceCounts,
  readReviewer,
} from "./coverage-queries";
import { evidenceInterval } from "../../../../../../queries/runDetails";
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
  const evidence = (status: string) => ({ run: { status } });
  it("re-reads a ready run only while a page waits for it", () => {
    expect(evidenceInterval(evidence("ready"), true)).toBe(10_000);
    expect(evidenceInterval(evidence("ready"))).toBe(false);
    expect(evidenceInterval(evidence("running"))).toBe(2_000);
    expect(evidenceInterval(evidence("done"), true)).toBe(false);
  });
});

vi.mock("../../../../../../../api-client/apiClient", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../../../../api-client/apiClient")
  >()),
  requestApi: vi.fn(),
}));

describe("coverageQueryOptions", () => {
  it("turns a 403 of the gate read into GateForbidden", async () => {
    vi.mocked(requestApi).mockRejectedValueOnce(
      new ApiError("no access", 403, "{}"),
    );
    const queryFn = coverageQueryOptions("s1", "a".repeat(40))
      .queryFn as () => Promise<unknown>;
    const error = await queryFn().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(GateForbidden);
    expect(error).toMatchObject({ status: 403, body: "{}" });
  });
  // Without a commit SHA the query never runs: isPending stays true, so the page must check isLoading.
  // The gate read is costly, so the page does not poll it on a timer.
  it("does not poll the gate on a timer", () => {
    expect(
      coverageQueryOptions("s1", "a".repeat(40)).refetchInterval,
    ).toBeUndefined();
  });
  it("is pending but not loading when the URL has no commit SHA", () => {
    const client = new QueryClient();
    const options = coverageQueryOptions("s1", "");
    const result = new QueryObserver(client, options).getOptimisticResult(
      client.defaultQueryOptions(options),
    );
    expect(result.isPending).toBe(true);
    expect(result.isLoading).toBe(false);
  });
});
