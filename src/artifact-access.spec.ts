import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("./registry-access");
  vi.resetModules();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockRegistry() {
  vi.doMock("./registry-access", () => ({
    getRegistryAccess: async () => ({
      baseUrl: "https://registry.customer.example",
      token: "scoped-token",
    }),
  }));
}

describe("artifact access", () => {
  it("fetches a registry artifact with the scoped token and returns a blob URL", async () => {
    mockRegistry();
    const fetchMock = vi.fn(async () => new Response("bytes", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:artifact-1");
    const access = await import("./artifact-access");

    const source = await access.fetchArtifactObjectUrl(
      "/artifacts/run/agent.log",
    );

    expect(source).toBe("blob:artifact-1");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://registry.customer.example/artifacts/run/agent.log",
      expect.objectContaining({
        credentials: "omit",
        headers: { Authorization: "Bearer scoped-token" },
      }),
    );
  });

  it("never sends the token to non-registry URLs", async () => {
    mockRegistry();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./artifact-access");

    const url = "https://trace.example.test/run.zip";
    expect(await access.fetchArtifactObjectUrl(url)).toBe(url);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(access.isRegistryArtifact("/artifacts/a")).toBe(true);
    expect(access.isRegistryArtifact(url)).toBe(false);
  });

  it("rejects when the registry does not return the artifact", async () => {
    mockRegistry();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 404 })),
    );
    const access = await import("./artifact-access");

    await expect(
      access.fetchArtifactObjectUrl("/artifacts/missing.png"),
    ).rejects.toThrow("HTTP 404");
  });
});
