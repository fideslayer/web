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

  it("refuses dot-segment paths and downloads non-inline types", async () => {
    mockRegistry();
    const access = await import("./artifact-access");

    expect(access.isRegistryArtifact("/artifacts/../api/keys")).toBe(false);
    expect(access.isRegistryArtifact("/artifacts/%2e%2e/api/keys")).toBe(false);
    expect(access.isRegistryArtifact("/artifacts/..\\api/keys")).toBe(false);
    expect(access.isRegistryArtifact("/artifacts/.\t./api/keys")).toBe(false);
    expect(access.isRegistryArtifact("/artifacts/run/a.png")).toBe(true);

    const types: string[] = [];
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      if (blob instanceof Blob) types.push(blob.type);
      return "blob:x";
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response("<script>x</script>", {
            headers: { "Content-Type": "text/html" },
          }),
      ),
    );
    await access.fetchArtifactObjectUrl("/artifacts/run/page.html");
    expect(types).toEqual(["application/octet-stream"]);
  });

  it.each(["text/plain", "application/json"])(
    "keeps %s inline",
    async (type) => {
      mockRegistry();
      const types: string[] = [];
      vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
        if (blob instanceof Blob) types.push(blob.type);
        return "blob:log";
      });
      vi.stubGlobal(
        "fetch",
        vi.fn(
          async () =>
            new Response("{}", {
              headers: { "Content-Type": type },
            }),
        ),
      );
      const access = await import("./artifact-access");
      await access.fetchArtifactObjectUrl("/artifacts/run/agent.log");
      expect(types).toEqual([type]);
    },
  );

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

  it("gives the cause and the registry trace id of a refused artifact", async () => {
    mockRegistry();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () => new Response('{"trace_id":"trace-1622"}', { status: 403 }),
      ),
    );
    const access = await import("./artifact-access");

    const error = await access
      .fetchArtifactObjectUrl("/artifacts/secret.png")
      .catch((caught: unknown) => caught);

    const failure = access.failureOf(error);
    expect(failure.reason).toBe("refused");
    expect(failure.traceCode).toBe("trace-1622");
  });
});
