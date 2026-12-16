import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("registry client", () => {
  it("sends each request to the active workspace registry with its scoped token", async () => {
    vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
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
      await import("./registry-client");
    const { setActiveRegistryWorkspace } = await import("../registry-access");

    setRegistryAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[1]?.[0] as Request;
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
    expect(request.headers.get("authorization")).toBe("Bearer scoped-token");
  }, 60_000); // A cold import of the generated client after resetModules; 5 s is too short under host load.
});
