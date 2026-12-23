import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../api-client/apiClient";
import { RunVerdictPage } from "./RunVerdictPage";

let error: unknown;
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: () => ({ isError: true, isPending: false, error }),
}));
vi.mock("./run-verdict-gate", () => ({
  useGateVerdictState: () => ({ kind: "idle" }),
}));
vi.mock("../report/query/run-report-query", () => ({
  useRunReportQuery: () => ({ isPending: false }),
}));
vi.mock("../../../repository-list-notice/repository-list-notice", () => ({
  RepositoryListNotice: () => null,
  RunLoadNotice: () => <b />,
}));
vi.mock("./RunVerdictView", () => ({
  RunVerdictView: ({ state }: { state: string }) => <p>{state}</p>,
}));

describe("RunVerdictPage evidence errors", () => {
  it.each([
    [new ApiError("gone", 404, ""), "no-run"],
    [new ApiError("down", 500, ""), "load-error"],
    [new ApiError("no", 401, ""), "load-error"],
    [new TypeError("Failed to fetch"), "load-error"],
  ])("shows the right state for %s", (failure, state) => {
    error = failure;
    expect(renderToStaticMarkup(<RunVerdictPage />)).toBe(
      `${state === "load-error" ? "<b></b>" : ""}<p>${state}</p>`,
    );
  });
});
