import { afterEach, expect, it, vi } from "vitest";

let access: { baseUrl: string; token: string } | null = null;
let onMinted: (() => void) | undefined;
vi.mock("./registry-access", () => ({
  activeRegistryWorkspaceId: () => null,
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

it("sends no Authorization header on the credential-free path and warns with the status when rejected", async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 400 }));
  vi.stubGlobal("fetch", fetchMock);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  access = { baseUrl: "https://registry.test", token: "scoped" };
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", { failure: "x" });
  sendRegistryDiagnostic(
    "/api/v1/client-auth/diagnostics/attributed",
    { failure: "x" },
    true,
  );
  await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(2));

  const [plain, attributed] = fetchMock.mock.calls.map(
    (call) => new Headers(call[1]?.headers),
  );
  expect(plain?.has("Authorization")).toBe(false);
  expect(attributed?.get("Authorization")).toBe("Bearer scoped");
  expect(warn).toHaveBeenCalledWith("Auth diagnostic rejected", {
    status: 400,
  });
  expect(JSON.stringify(warn.mock.calls)).not.toContain("scoped");
  warn.mockRestore();
});

it("warns without any detail when the fetch itself fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("secret scoped")));
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  access = { baseUrl: "https://registry.test", token: "scoped" };
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", { failure: "x" });
  await vi.waitFor(() =>
    expect(warn).toHaveBeenCalledWith("Auth diagnostic not sent"),
  );
  expect(JSON.stringify(warn.mock.calls)).not.toContain("secret");
  warn.mockRestore();
});
