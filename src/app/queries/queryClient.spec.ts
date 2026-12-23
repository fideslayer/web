import { afterEach, expect, it, vi } from "vitest";
import {
  getRegistryAccess,
  setActiveRegistryWorkspace,
  setRegistryUserTokenProvider,
} from "../../registry/registry-access";
import { queryClient } from "./queryClient";

afterEach(() => {
  vi.useRealTimers();
  queryClient.clear();
});

// The token request itself is out of scope: the query only has to get past the workspace check.
const query = () =>
  queryClient.fetchQuery({
    queryKey: ["early"],
    queryFn: () =>
      getRegistryAccess().catch((error: Error) => {
        if (error.message.startsWith("Select a workspace")) throw error;
        return "past the workspace check";
      }),
  });

it("finishes an early query soon after the workspace is selected", async () => {
  vi.useFakeTimers();
  setRegistryUserTokenProvider(async () => null);
  const early = query();
  await vi.advanceTimersByTimeAsync(500);
  setActiveRegistryWorkspace("ws-a");
  await vi.advanceTimersByTimeAsync(100);

  await expect(early).resolves.toBe("past the workspace check");
  setActiveRegistryWorkspace(null);
});

it("still fails after 3 s when no workspace is selected", async () => {
  vi.useFakeTimers();
  setRegistryUserTokenProvider(async () => null);
  const refused = expect(query()).rejects.toThrow("Select a workspace");
  await vi.advanceTimersByTimeAsync(3000);

  await refused;
});
