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
    vi.stubGlobal("window", { location: { origin: "http://web.test" } });
    const { registryClient } = await import("./registry-client");
    const { setRegistryBaseUrl } = await import("../registry-base-url");

    setRegistryBaseUrl("https://registry.customer.example");
    await registryClient.GET("/api/v1/systems");

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.url).toBe(
      "https://registry.customer.example/api/v1/systems",
    );
  }, 60_000); // A cold import of the generated client after resetModules; 5 s is too short under host load.
});
