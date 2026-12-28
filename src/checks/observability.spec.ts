import { describe, expect, it } from "vitest";
import { tracePropagationOrigins } from "../observability/observability";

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

  it("never sends trace context to a workspace registry origin", () => {
    const origins = tracePropagationOrigins(
      "https://app.example.test",
      "https://auth.example.test/api",
    );
    expect(origins).toEqual([
      "https://app.example.test",
      "https://auth.example.test",
    ]);
    expect(origins).not.toContain("https://registry.customer.test");
  });
});
