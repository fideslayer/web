import { describe, expect, it } from "vitest";
import { ApiError } from "../../../../../../api-client/apiClient";
import { gateStateOf } from "./run-verdict-gate";

describe("gateStateOf", () => {
  const data = { status: "approved", run_id: "run_1" };

  it("is idle when the gate query is off", () => {
    expect(gateStateOf(false, { isError: false, error: null })).toEqual({
      kind: "idle",
    });
  });

  it("is loading until the gate answers", () => {
    expect(gateStateOf(true, { isError: false, error: null })).toEqual({
      kind: "loading",
    });
  });

  it("carries the verdict when the gate answers", () => {
    expect(gateStateOf(true, { data, isError: false, error: null })).toEqual({
      kind: "verdict",
      verdict: data,
    });
  });

  it("maps a 404 with reason no_run to missing", () => {
    const error = new ApiError(
      "no run for this commit",
      404,
      JSON.stringify({ error: "no run for this commit", reason: "no_run" }),
    );
    expect(gateStateOf(true, { isError: true, error })).toEqual({
      kind: "missing",
    });
  });

  it("maps any other failure to error", () => {
    const notFoundOtherReason = new ApiError(
      "gone",
      404,
      JSON.stringify({ reason: "other" }),
    );
    const serverError = new ApiError("boom", 500, "boom");
    const network = new Error("network");
    expect(
      gateStateOf(true, { isError: true, error: notFoundOtherReason }),
    ).toEqual({ kind: "error", error: notFoundOtherReason });
    expect(gateStateOf(true, { isError: true, error: serverError })).toEqual({
      kind: "error",
      error: serverError,
    });
    expect(gateStateOf(true, { isError: true, error: network })).toEqual({
      kind: "error",
      error: network,
    });
  });
});
