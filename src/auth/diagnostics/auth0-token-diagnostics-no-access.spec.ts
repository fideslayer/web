import { afterEach, expect, it, vi } from "vitest";
vi.mock("../../registry/registry-access", () => ({
  activeRegistryWorkspaceId: () => null,
  currentRegistryAccess: vi.fn(() => null),
  onRegistryAccessMinted: () => undefined,
  registryUserEpoch: () => 0,
}));
import { currentRegistryAccess } from "../../registry/registry-access";
import {
  auth0TokenFailureDiagnostic,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("sends nothing when no registry access is cached yet", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  expect(currentRegistryAccess()).toBeNull();

  await reportAuth0TokenFailure(
    auth0TokenFailureDiagnostic({ error: "access_denied", statusCode: 403 }),
    "api",
  );

  expect(fetchMock).not.toHaveBeenCalled();
});
