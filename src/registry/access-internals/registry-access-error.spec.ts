import type { Span } from "@opentelemetry/api";
import { describe, expect, it, vi } from "vitest";
import {
  RegistryAccessError,
  registryAccessMessage,
  reportRegistryAccessFailure,
} from "./registry-access-error";

describe("registry access errors", () => {
  it("keeps the code on the error and the fixed message for it", () => {
    const error = new RegistryAccessError("token-lifetime-invalid");

    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("token-lifetime-invalid");
    expect(error.name).toBe("RegistryAccessError");
    expect(registryAccessMessage(error)).toBe(
      "Registry access was issued with an invalid lifetime.",
    );
  });

  it("maps the sign-in-required and no-workspace codes to their messages", () => {
    expect(
      registryAccessMessage(new RegistryAccessError("sign-in-required")),
    ).toBe("Sign in to use this workspace.");
    expect(registryAccessMessage(new RegistryAccessError("no-workspace"))).toBe(
      "Select a workspace before using its registry.",
    );
  });

  it("gives other errors one generic message without their text", () => {
    expect(registryAccessMessage(new Error("https://leak.example/token"))).toBe(
      "The registry is unavailable. Try again.",
    );
  });

  it("logs the trace ids without the error text, and ignores a cancelled call", () => {
    const span = {
      setAttribute: vi.fn(),
      setStatus: vi.fn(),
      spanContext: () => ({ traceId: "trace", spanId: "span" }),
    } as unknown as Span;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    reportRegistryAccessFailure(span, new DOMException("x", "AbortError"));
    expect(span.setStatus).not.toHaveBeenCalled();
    reportRegistryAccessFailure(span, new Error("https://leak.example/token"));

    expect(log.mock.calls).toEqual([
      [
        "Registry access failed: unexpected error",
        { trace_id: "trace", span_id: "span" },
      ],
    ]);
    log.mockRestore();
  });
});
