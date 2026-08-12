import { describe, expect, it } from "vitest";
import { tracePropagationOrigins } from "./observability";

describe("tracePropagationOrigins", () => {
  it("allows W3C trace context for the configured cross-origin API", () => {
    expect(
      tracePropagationOrigins(
        "http://localhost:5173",
        "http://127.0.0.1:8877/api/v1",
      ),
    ).toEqual(["http://localhost:5173", "http://127.0.0.1:8877"]);
  });

  it("deduplicates the same-origin API", () => {
    expect(tracePropagationOrigins("http://localhost:5173", "")).toEqual([
      "http://localhost:5173",
    ]);
  });
});
