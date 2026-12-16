import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("registry client", () => {
  it("sends each request to the active workspace registry origin", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient } = await import("./registry-client");
    const { setRegistryBaseUrl } = await import("../registry-base-url");

    setRegistryBaseUrl("https://registry.customer.example");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
  }, 60_000); // A cold import of the generated client after resetModules; 5 s is too short under host load.

  it("builds a valid write request with a JSON body for a workspace registry", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("{}", {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient } = await import("./registry-client");
    const { setRegistryBaseUrl } = await import("../registry-base-url");

    setRegistryBaseUrl("https://registry.customer.example");
    await registryClient.POST("/api/v1/systems", {
      body: { name: "Lab", workspace_id: "workspace-1" },
    });

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request.method).toBe("POST");
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
    expect(await request.text()).toBe(
      JSON.stringify({ name: "Lab", workspace_id: "workspace-1" }),
    );
  }, 60_000);

  it("sends the Auth0 token to the hosted registry origin", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } = await import(
      "./registry-client"
    );
    const { setRegistryBaseUrl } = await import("../registry-base-url");

    setRegistryBaseUrl("http://web.test");
    setRegistryAccessTokenProvider(async () => "auth0-token");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request.headers.get("Authorization")).toBe("Bearer auth0-token");
  }, 60_000);

  it("never sends the Auth0 token to another registry origin", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("[]", {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { origin: "http://web.test" });
    const { registryClient, setRegistryAccessTokenProvider } = await import(
      "./registry-client"
    );
    const { setRegistryBaseUrl } = await import("../registry-base-url");

    setRegistryBaseUrl("https://registry.customer.example");
    setRegistryAccessTokenProvider(async () => "auth0-token");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request.headers.get("Authorization")).toBeNull();
  }, 60_000);
});
