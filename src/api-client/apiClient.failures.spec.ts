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

const traceIdPattern = /^[0-9a-f]{32}$/;
const spanIdPattern = /^[0-9a-f]{16}$/;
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

async function rejection(promise: Promise<unknown>): Promise<Error> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof Error) return error;
    throw error;
  }
  throw new Error("expected a rejection");
}

describe("requestApi failure errors", () => {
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

  it("throws a NetworkError with the original message, cause and trace id, and logs its error name", async () => {
    const networkError = new TypeError("Failed to fetch");
    const fetchMock = stubFetch(() => Promise.reject(networkError));
    const { requestApi } = await load();

    const err = await rejection(requestApi("/a?x=1"));

    const { traceId, spanId } = sentIds(fetchMock);
    expect(err.name).toBe("NetworkError");
    expect(err.message).toBe("Failed to fetch");
    expect(err.cause).toBe(networkError);
    expect(err).toHaveProperty("traceId", traceId);
    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      path: "/a",
      status: null,
      trace_id: traceId,
      span_id: spanId,
      error: "TypeError",
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain("Failed to fetch");
  });

  it("throws a ResponseShapeError when a success body is not JSON and logs it once as an error", async () => {
    stubFetch(() => new Response("not json", { status: 200 }));
    const { requestApi } = await load();

    const err = await rejection(requestApi("/a"));

    expect(err.name).toBe("ResponseShapeError");
    expect(err.cause).toBeInstanceOf(SyntaxError);
    expect(err).toHaveProperty(
      "traceId",
      expect.stringMatching(traceIdPattern),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("registry request failed", {
      method: "GET",
      path: "/a",
      status: 200,
      trace_id: expect.stringMatching(traceIdPattern),
      span_id: expect.stringMatching(spanIdPattern),
      error: "SyntaxError",
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it("rethrows an AbortError from the body read unchanged and does not log it", async () => {
    const abort = new DOMException("The operation was aborted.", "AbortError");
    stubFetch(
      () =>
        new Response(
          new ReadableStream({ pull: (controller) => controller.error(abort) }),
          { status: 200 },
        ),
    );
    const { requestApi } = await load();

    await expect(requestApi("/a")).rejects.toBe(abort);

    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
