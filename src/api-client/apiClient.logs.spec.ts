import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const env = vi.hoisted(() => ({
  clientEnv: { VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "" },
}));

vi.mock("../env", () => env);
vi.mock("../registry/registry-access", () => ({
  getRegistryAccess: async () => ({
    baseUrl: "https://registry.test",
    token: null,
  }),
  setRegistryUserTokenProvider: vi.fn(),
}));

const load = () => import("./apiClient");

function stubFetch(response: () => Response | Promise<Response>) {
  const fetchMock = vi.fn(
    async (_input: string, _init: { headers: Record<string, string> }) =>
      response(),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// Returns the ids in the traceparent the client sent: 00-<trace id>-<span id>-01.
function sentIds(fetchMock: ReturnType<typeof stubFetch>) {
  const traceparent = fetchMock.mock.calls[0]![1].headers.traceparent!;
  const [, traceId, spanId] = traceparent.split("-");
  return { traceId, spanId };
}

describe("requestApi failure logs", () => {
  let warn: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = "";
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    error = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("logs a 4xx once as a warning with the path without its query and no error name", async () => {
    const fetchMock = stubFetch(
      () => new Response('{"error":"secret body"}', { status: 404 }),
    );
    const { requestApi } = await load();

    await requestApi("/runs/1?token=secret-query", { method: "POST" }).catch(
      () => {},
    );

    const { traceId, spanId } = sentIds(fetchMock);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith("registry request failed", {
      method: "POST",
      path: "/runs/1",
      status: 404,
      trace_id: traceId,
      span_id: spanId,
    });
    expect(JSON.stringify(warn.mock.calls)).not.toContain("secret");
    expect(error).not.toHaveBeenCalled();
  });

  it("logs a 5xx as an error with our trace and span ids", async () => {
    const fetchMock = stubFetch(() => new Response("", { status: 503 }));
    const { requestApi } = await load();

    await requestApi("/a").catch(() => {});

    const { traceId, spanId } = sentIds(fetchMock);
    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      path: "/a",
      status: 503,
      trace_id: traceId,
      span_id: spanId,
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it("logs null ids when the fetch instrumentation adds the traceparent", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = "https://o.test";
    vi.stubGlobal("location", { origin: "https://registry.test" });
    stubFetch(() => new Response("", { status: 503 }));
    const { requestApi } = await load();

    await requestApi("/a").catch(() => {});

    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      path: "/a",
      status: 503,
      trace_id: null,
      span_id: null,
    });
  });

  it("does not log a network AbortError", async () => {
    const abort = new DOMException("The operation was aborted.", "AbortError");
    stubFetch(() => Promise.reject(abort));
    const { requestApi } = await load();

    await expect(requestApi("/a")).rejects.toBe(abort);

    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
