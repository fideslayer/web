import { afterEach, expect, it, vi } from "vitest";

let access: { baseUrl: string; token: string } | null = null;
let onMinted: (() => void) | undefined;
vi.mock("../registry-access", () => ({
  currentRegistryAccess: () => access,
  onRegistryAccessMinted: (listener: () => void) => {
    onMinted = listener;
  },
}));

afterEach(() => {
  access = null;
  onMinted = undefined;
  vi.unstubAllGlobals();
});

it("holds a diagnostic without a token and sends it after the next mint", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 202 }));
  vi.stubGlobal("fetch", fetchMock);
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {
    failure: "consent_required",
  });
  expect(fetchMock).not.toHaveBeenCalled();

  access = { baseUrl: "https://registry.test", token: "scoped" };
  onMinted?.();

  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    "https://registry.test/api/v1/client-auth/diagnostics",
    expect.objectContaining({
      body: JSON.stringify({ failure: "consent_required" }),
      method: "POST",
    }),
  );
});
