import { trace, type Span } from "@opentelemetry/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { requestApi } from "../api-client/apiClient";
import { logFailedRequests } from "./request-failure-log";

vi.mock("../registry/registry-access", () => ({
  getRegistryAccess: async () => ({ baseUrl: "https://registry.test" }),
  setRegistryUserTokenProvider: () => {},
}));

function start(send: () => Promise<Response>) {
  vi.stubGlobal("fetch", send);
  logFailedRequests();
  return {
    warn: vi.spyOn(console, "warn").mockImplementation(() => {}),
    error: vi.spyOn(console, "error").mockImplementation(() => {}),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("failed request log", () => {
  it.each([
    ["with", { trace_id: "abc123" }, "abc123"],
    ["without", {}, undefined],
  ])(
    "logs once %s the server's trace id, and no id from the URL",
    async (_name, extra, traceId) => {
      const body = JSON.stringify({ error: "secret text", ...extra });
      const log = start(async () => new Response(body, { status: 409 }));
      await expect(
        requestApi("/runs/3f2a9c1e-77b0/review?q=1", { method: "POST" }),
      ).rejects.toMatchObject({ status: 409, traceId });
      expect(log.error).not.toHaveBeenCalled();
      expect(log.warn.mock.calls).toStrictEqual([
        [
          "request failed",
          {
            error: "HttpError",
            status: 409,
            method: "POST",
            route: "/api/v1/runs/:id/review",
            trace_id: traceId,
            span_id: undefined,
          },
        ],
      ]);
    },
  );

  it("marks the request span on a network error and logs its ids", async () => {
    const traceId = "1".repeat(32);
    const spanId = "2".repeat(16);
    const setStatus = vi.fn();
    const span: Span = Object.assign(
      trace.wrapSpanContext({ traceId, spanId, traceFlags: 1 }),
      { setStatus },
    );
    vi.spyOn(trace, "getActiveSpan").mockReturnValue(span);
    const log = start(async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(
      fetch("https://auth.test/oauth/token", { method: "POST" }),
    ).rejects.toThrow(TypeError);
    expect(setStatus).toHaveBeenCalledWith({ code: 2 });
    expect(log.error).toHaveBeenCalledExactlyOnceWith("request failed", {
      error: "TypeError",
      status: undefined,
      method: "POST",
      route: "/oauth/token",
      trace_id: traceId,
      span_id: spanId,
    });
  });

  it("does not log a success or a cancelled request", async () => {
    const answers = [
      async () => new Response("{}"),
      async () => {
        throw new DOMException("stop", "AbortError");
      },
    ];
    const log = start(() => answers.shift()!());
    await fetch("https://registry.test/a");
    await expect(fetch("https://registry.test/a")).rejects.toThrow("stop");
    expect(log.warn).not.toHaveBeenCalled();
    expect(log.error).not.toHaveBeenCalled();
  });
});
