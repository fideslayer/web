import { trace } from "@opentelemetry/api";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("../registry/registry-access");
  vi.resetModules();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockRegistry() {
  vi.doMock("../registry/registry-access", async (importOriginal) => ({
    ...(await importOriginal<typeof import("../registry/registry-access")>()),
    getRegistryAccess: async () => ({
      baseUrl: "https://registry.customer.example",
      token: "scoped-token",
    }),
  }));
}

type Modules = {
  registry: typeof import("../registry/registry-access");
  errors: typeof import("../registry/errors/registry-errors");
  client: typeof import("../api-client/apiClient");
};

describe("one failure mapper for the file read and the list read", () => {
  // The factories take the modules the test loads, so each error class is the one the mapper sees.
  it.each<[string, (m: Modules) => unknown, string]>([
    [
      "signed out",
      (m) => new m.errors.RegistrySignedOutError("Sign in."),
      "signedOut",
    ],
    ["no workspace", (m) => new m.errors.NoWorkspaceError(), "noWorkspace"],
    [
      "unusable access",
      (m) => new m.errors.RegistryAccessError("with an invalid lifetime"),
      "server",
    ],
    ["expired", (m) => new m.client.ApiError("Expired", 401, ""), "signedOut"],
    ["refused", (m) => new m.client.ApiError("Forbidden", 403, ""), "refused"],
    ["missing", (m) => new m.client.ApiError("Not found", 404, ""), "missing"],
    ["server error", (m) => new m.client.ApiError("Boom", 500, ""), "server"],
    ["no connection", () => new TypeError("Failed to fetch"), "offline"],
    ["broken file", () => new Error("body stream failed"), "broken"],
  ])("maps %s to its cause", async (_name, makeError, reason) => {
    mockRegistry();
    const access = await import("./artifact-access");
    const modules: Modules = {
      registry: await import("../registry/registry-access"),
      errors: await import("../registry/errors/registry-errors"),
      client: await import("../api-client/apiClient"),
    };

    const failure = access.failureOf(makeError(modules));

    expect(failure.reason).toBe(reason);
    expect(failure.traceCode).toMatch(/^[0-9A-Za-z]{1,12}$/);
  });

  it("keeps the messages that views print", async () => {
    const errors = await import("../registry/errors/registry-errors");

    expect([
      new errors.NoWorkspaceError().message,
      new errors.RegistryAccessError("for another workspace").message,
      new errors.RegistryAccessError("with an invalid lifetime").message,
    ]).toEqual([
      "Select a workspace before using its registry.",
      "Registry access was issued for another workspace.",
      "Registry access was issued with an invalid lifetime.",
    ]);
  });

  it("maps a body that does not read to a broken file", async () => {
    mockRegistry();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        const response = new Response("bytes", { status: 200 });
        vi.spyOn(response, "blob").mockRejectedValue(new TypeError("reset"));
        return response;
      }),
    );
    const access = await import("./artifact-access");

    const error = await access
      .fetchArtifactObjectUrl("/artifacts/run/agent.log")
      .catch((caught: unknown) => caught);

    expect(access.failureOf(error).reason).toBe("broken");
  });
});

describe("the code on the screen is the trace of the recorded span", () => {
  afterEach(() => trace.disable());

  it("gives the code, the trace id and the span id of one span", async () => {
    new WebTracerProvider().register();
    const access = await import("./artifact-access");

    const failure = access.failureOf(new TypeError("Failed to fetch"));

    expect(failure.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(failure.spanId).toMatch(/^[0-9a-f]{16}$/);
    expect(failure.traceCode).toBe(failure.traceId?.slice(0, 12).toUpperCase());
  });
});
