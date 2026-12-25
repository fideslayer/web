import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import {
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
  it("names the owner of an agent when the registry sends no name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana K.");
    expect(
      readReviewer(evidence, { ...viewer, sub: "auth0|b" })?.on_behalf_of_name,
    ).toBeNull();
  });
  it("keeps the registry owner name over the viewer name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
      on_behalf_of_name: "Registry K.",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe(
      "Registry K.",
    );
  });
  it("takes reviewed_by as the owner when on_behalf_of is absent", () => {
    const evidence = { reviewed_by: "auth0|a", reviewed_via: "agent" as const };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana K.");
  });
  it("knows the owner id but shows no name to another member", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const reviewer = readReviewer(evidence, {
      sub: "auth0|b",
      name: "Dana K.",
    });
    expect(reviewer).toMatchObject({
      on_behalf_of_name: null,
      owner_known: true,
    });
  });
  it("knows no owner when no owner id is recorded", () => {
    const evidence = {
      reviewed_via: "agent" as const,
      reviewed_display_name: "Agent",
    };
    expect(readReviewer(evidence, { sub: "auth0|b" })).toMatchObject({
      on_behalf_of_name: null,
      owner_known: false,
    });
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

describe("coverageQueryOptions", () => {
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
