import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

function stubTokenResponse(expiresIn: number) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        access_token: "token-ws-a",
        audience: "https://a.registry.example",
        expires_in: expiresIn,
        workspace_id: "ws-a",
      }),
    ),
  );
}

it("returns no cached access before a mint, or inside the refresh margin", async () => {
  stubTokenResponse(30);
  const access = await import("./registry-access");
  access.setRegistryUserTokenProvider(async () => "user-token");
  access.setActiveRegistryWorkspace("ws-a");

  expect(access.currentRegistryAccess()).toBeNull();
  await access.getRegistryAccess();
  // expires_in 30 is inside the 60 second refresh margin, so the cache is not offered.
  expect(access.currentRegistryAccess()).toBeNull();
});

it("offers the cached access and drops it after a workspace switch", async () => {
  stubTokenResponse(600);
  const access = await import("./registry-access");
  access.setRegistryUserTokenProvider(async () => "user-token");
  access.setActiveRegistryWorkspace("ws-a");
  await access.getRegistryAccess();

  expect(access.currentRegistryAccess()).toMatchObject({
    token: "token-ws-a",
  });
  access.setActiveRegistryWorkspace("ws-b");
  expect(access.currentRegistryAccess()).toBeNull();
});
