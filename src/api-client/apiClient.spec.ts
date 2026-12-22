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

const traceparentPattern = /^00-([0-9a-f]{32})-[0-9a-f]{16}-01$/;
const traceIdPattern = /^[0-9a-f]{32}$/;
const load = () => import("./apiClient");

function stubFetch(response: () => Response | Promise<Response>) {
  const fetchMock = vi.fn(
    async (_input: string, _init: { headers: Record<string, string> }) =>
      response(),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function sentHeaders(fetchMock: ReturnType<typeof stubFetch>, index: number) {
  return fetchMock.mock.calls[index]![1].headers;
}

describe("requestApi tracing and failure logs", () => {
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

  it("sends a new W3C traceparent per request and puts its trace id on ApiError", async () => {
    const fetchMock = stubFetch(() => new Response("{}", { status: 500 }));
    const { requestApi, ApiError } = await load();

    let first: unknown;
    let second: unknown;
    await requestApi("/a").catch((e: unknown) => (first = e));
    await requestApi("/b").catch((e: unknown) => (second = e));

    const sentFirst = sentHeaders(fetchMock, 0).traceparent!;
    const sentSecond = sentHeaders(fetchMock, 1).traceparent!;
    expect(sentFirst).toMatch(traceparentPattern);
    expect(sentSecond).toMatch(traceparentPattern);
    expect(sentFirst).not.toBe(sentSecond);
    expect(first).toBeInstanceOf(ApiError);
    if (!(first instanceof ApiError) || !(second instanceof ApiError)) {
      throw new Error("expected an ApiError");
    }
    expect(first.traceId).toBe(sentFirst.match(traceparentPattern)![1]);
    expect(second.traceId).toBe(sentSecond.match(traceparentPattern)![1]);
  });

  it("sends no traceparent of its own when the trace endpoint is set", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT =
      "https://otel.test/v1/traces";
    const fetchMock = stubFetch(() => new Response("{}", { status: 404 }));
    const { requestApi, ApiError } = await load();

    let err: unknown;
    await requestApi("/a").catch((e: unknown) => (err = e));

    expect(sentHeaders(fetchMock, 0)).not.toHaveProperty("traceparent");
    if (!(err instanceof ApiError)) throw new Error("expected an ApiError");
    expect(err.traceId).toBeUndefined();
    expect(warn).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      status: 404,
      trace_id: null,
    });
  });

  it("logs a 4xx once as a warning with method, status and trace id only", async () => {
    stubFetch(() => new Response('{"error":"secret body"}', { status: 404 }));
    const { requestApi } = await load();

    await requestApi("/runs/1", { method: "POST" }).catch(() => {});

    expect(warn).toHaveBeenCalledTimes(1);
    const [message, fields] = warn.mock.calls[0]!;
    expect(message).toBe("registry request failed");
    expect(fields).toEqual({
      method: "POST",
      status: 404,
      trace_id: expect.stringMatching(traceIdPattern),
    });
    expect(JSON.stringify(warn.mock.calls)).not.toContain("secret body");
    expect(error).not.toHaveBeenCalled();
  });

  it("logs a 5xx as an error", async () => {
    stubFetch(() => new Response("", { status: 503 }));
    const { requestApi } = await load();

    await requestApi("/a").catch(() => {});

    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      status: 503,
      trace_id: expect.stringMatching(traceIdPattern),
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it("logs a network failure as an error with status null and rethrows the original error", async () => {
    const networkError = new TypeError("Failed to fetch");
    stubFetch(() => Promise.reject(networkError));
    const { requestApi } = await load();

    await expect(requestApi("/a")).rejects.toBe(networkError);

    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      status: null,
      trace_id: expect.stringMatching(traceIdPattern),
    });
  });

  it("does not log an aborted request", async () => {
    const abort = new DOMException("The operation was aborted.", "AbortError");
    stubFetch(() => Promise.reject(abort));
    const { requestApi } = await load();

    await expect(requestApi("/a")).rejects.toBe(abort);

    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
