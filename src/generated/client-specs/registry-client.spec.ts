import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("registry client", () => {
  it("sends each request to the active workspace registry with its scoped token", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        return Response.json({
          access_token: "scoped-token",
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[1]?.[0];
    if (!(request instanceof Request)) throw new Error("expected a Request");
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
    expect(request.headers.get("authorization")).toBe("Bearer scoped-token");
  }, 60_000); // A cold import of the generated client after resetModules; 5 s is too short under host load.
  it("builds a valid write request with a JSON body for the workspace registry", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        return Response.json({
          access_token: "scoped-token",
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response("{}", {
        headers: { "content-type": "application/json" },
        status: 200,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    await registryClient.POST("/api/v1/systems", {
      body: { name: "Lab", workspace_id: "workspace-1" },
    });

    const request = fetchMock.mock.calls[1]?.[0];
    if (!(request instanceof Request)) throw new Error("expected a Request");
    expect(request.method).toBe("POST");
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
    expect(await request.text()).toBe(
      JSON.stringify({ name: "Lab", workspace_id: "workspace-1" }),
    );
  }, 60_000);
});

describe("registry client without a user token provider", () => {
  it("sends the request unchanged to the same-origin proxy with no Authorization header", async () => {
    const fetchMock = vi.fn(
      async (_input: Request | string) =>
        new Response("[]", {
          headers: { "content-type": "application/json" },
          status: 200,
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(null);
    setActiveRegistryWorkspace("development");
    await registryClient.GET("/api/v1/systems");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const request = fetchMock.mock.calls[0]?.[0];
    if (!(request instanceof Request)) throw new Error("expected a Request");
    expect(request.url).toBe("http://web.test/api/v1/systems");
    expect(request.headers.get("authorization")).toBeNull();
  }, 60_000);
});

describe("registry client after a rejected token", () => {
  it("mints a new scoped token and retries the request once after a 401", async () => {
    let mints = 0;
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        mints += 1;
        return Response.json({
          access_token: `scoped-${mints}`,
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      const authorization =
        input instanceof Request ? input.headers.get("authorization") : null;
      if (authorization !== "Bearer scoped-2") {
        return new Response(null, { status: 401 });
      }
      return new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(200);
    expect(mints).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const retried = fetchMock.mock.calls[3]?.[0];
    if (!(retried instanceof Request)) throw new Error("expected a Request");
    expect(retried.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
  }, 60_000);

  it("returns the second 401 without a third attempt", async () => {
    let mints = 0;
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        mints += 1;
        return Response.json({
          access_token: `scoped-${mints}`,
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response(null, { status: 401 });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(401);
    expect(mints).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  }, 60_000);

  it("returns the original 401 when a new token cannot be minted", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        return Response.json({
          access_token: "scoped-1",
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response(null, { status: 401 });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    // The user signs out before the retry: the first mint works, the second has no user token.
    setRegistryAccessTokenProvider(
      vi
        .fn<() => Promise<string | null>>()
        .mockResolvedValueOnce("user-token")
        .mockResolvedValue(null),
    );
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  }, 60_000);

  it("logs one fixed line and keeps the original 401 when a new token cannot be minted", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        return Response.json({
          access_token: "scoped-1",
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response(null, { status: 401 });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(
      vi
        .fn<() => Promise<string | null>>()
        .mockResolvedValueOnce("user-token")
        .mockRejectedValue(new Error("provider secret text")),
    );
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(401);
    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith(
      "Registry token mint after 401 failed",
      {
        failure: "mint",
        status: 401,
        traceId: expect.any(String),
        spanId: expect.any(String),
        serverTraceId: null,
      },
    );
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain(
      "provider secret text",
    );
    consoleError.mockRestore();
  }, 60_000);

  it("keeps the original 401 and logs nothing after a sign-out", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        return Response.json({
          access_token: "scoped-1",
          audience: "https://registry.customer.example",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      return new Response(null, { status: 401 });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(
      vi
        .fn<() => Promise<string | null>>()
        .mockResolvedValueOnce("user-token")
        .mockResolvedValue(null),
    );
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(401);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  }, 60_000);

  it("does not retry a POST in a new workspace after a switch, and keeps the new workspace's token", async () => {
    const registryCalls: string[] = [];
    const {
      setActiveRegistryWorkspace,
      getRegistryAccess,
      currentRegistryAccess,
    } = await import("../../registry/registry-access");
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      const mint = /\/workspaces\/(ws-[ab])\/registry-token/.exec(url);
      if (mint) {
        const workspace = mint[1];
        return Response.json({
          access_token: `token-${workspace}`,
          audience: `https://registry-${workspace}.example`,
          expires_in: 600,
          workspace_id: workspace,
        });
      }
      registryCalls.push(url);
      if (registryCalls.length === 1) {
        // The switch happens while the POST is in flight. Workspace B gets its own token before the 401 arrives.
        setActiveRegistryWorkspace("ws-b");
        await getRegistryAccess();
        return new Response(null, { status: 401 });
      }
      return new Response("{}", {
        headers: { "content-type": "application/json" },
        status: 200,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    const { response } = await registryClient.POST("/api/v1/systems", {
      body: { name: "Lab", workspace_id: "ws-a" },
    });

    expect(response.status).toBe(401);
    expect(registryCalls).toEqual([
      "https://registry-ws-a.example/api/v1/systems",
    ]);
    expect(currentRegistryAccess()?.token).toBe("token-ws-b");
    const mints = fetchMock.mock.calls.filter(([input]) =>
      (typeof input === "string" ? input : input.url).includes(
        "/registry-token",
      ),
    );
    expect(mints).toHaveLength(2);
  }, 60_000);

  it("retries on the same registry path when the audience has a path", async () => {
    let mints = 0;
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/registry-token")) {
        mints += 1;
        return Response.json({
          access_token: `scoped-${mints}`,
          audience: "https://registry.customer.example/base",
          expires_in: 600,
          workspace_id: "ws-1",
        });
      }
      const authorization =
        input instanceof Request ? input.headers.get("authorization") : null;
      if (authorization !== "Bearer scoped-2") {
        return new Response(null, { status: 401 });
      }
      return new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } =
      await import("../registry-client");
    const { setActiveRegistryWorkspace } =
      await import("../../registry/registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    const { response } = await registryClient.GET("/api/v1/systems");

    expect(response.status).toBe(200);
    const retried = fetchMock.mock.calls[3]?.[0];
    if (!(retried instanceof Request)) throw new Error("expected a Request");
    expect(retried.url).toBe(
      "https://registry.customer.example/base/api/v1/systems",
    );
  }, 60_000);
});
