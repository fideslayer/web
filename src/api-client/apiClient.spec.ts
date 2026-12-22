import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const env = vi.hoisted(() => ({
  clientEnv: { VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "" },
}));
const registry = vi.hoisted(() => ({ baseUrl: "https://registry.test" }));

vi.mock("../env", () => env);
vi.mock("../registry/registry-access", () => ({
  getRegistryAccess: async () => ({ baseUrl: registry.baseUrl, token: null }),
  setRegistryUserTokenProvider: vi.fn(),
}));

const traceparentPattern = /^00-([0-9a-f]{32})-[0-9a-f]{16}-01$/;
const otelEndpoint = "https://otel.test/v1/traces";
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

describe("requestApi traceparent", () => {
  beforeEach(() => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = "";
    registry.baseUrl = "https://registry.test";
    vi.spyOn(console, "error").mockImplementation(() => {});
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

  it("sends no traceparent of its own when the registry is on the page origin and tracing is on", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = otelEndpoint;
    vi.stubGlobal("location", { origin: "https://registry.test" });
    const fetchMock = stubFetch(() => new Response("{}"));
    const { requestApi } = await load();

    await requestApi("/a");

    expect(sentHeaders(fetchMock, 0)).not.toHaveProperty("traceparent");
  });

  it("treats a relative registry base as the page origin", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = otelEndpoint;
    registry.baseUrl = "";
    vi.stubGlobal("location", { origin: "https://app.test" });
    const fetchMock = stubFetch(() => new Response("{}"));
    const { requestApi } = await load();

    await requestApi("/a");

    expect(sentHeaders(fetchMock, 0)).not.toHaveProperty("traceparent");
  });

  it("sends its own traceparent when tracing is on but the registry is on another origin", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = otelEndpoint;
    vi.stubGlobal("location", { origin: "https://app.test" });
    const fetchMock = stubFetch(() => new Response("{}"));
    const { requestApi } = await load();

    await requestApi("/a");

    expect(sentHeaders(fetchMock, 0).traceparent).toMatch(traceparentPattern);
  });

  it("sends its own traceparent when there is no page location", async () => {
    env.clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = otelEndpoint;
    const fetchMock = stubFetch(() => new Response("{}"));
    const { requestApi } = await load();

    await requestApi("/a");

    expect(sentHeaders(fetchMock, 0).traceparent).toMatch(traceparentPattern);
  });
});
