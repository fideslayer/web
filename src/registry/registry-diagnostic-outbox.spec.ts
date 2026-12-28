import { afterEach, expect, it, vi } from "vitest";
import { registryTraceId } from "../observability/trace-code";

type Access = { baseUrl: string; token: string; workspaceId?: string };
let access: Access | null = null;
const mintListeners = new Set<() => void>();
vi.mock("./registry-access", () => ({
  activeRegistryWorkspaceId: () => null,
  currentRegistryAccess: () => access,
  onRegistryAccessMinted: (listener: () => void) => {
    mintListeners.add(listener);
  },
}));

afterEach(() => {
  access = null;
  vi.unstubAllGlobals();
});

it("holds a diagnostic without a token and sends it after the next mint", async () => {
  const fetchMock = stubFetch();
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {
    failure: "consent_required",
  });
  expect(fetchMock).not.toHaveBeenCalled();

  access = { baseUrl: "https://registry.test", token: "scoped" };
  for (const listener of mintListeners) listener();

  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    "https://registry.test/api/v1/client-auth/diagnostics",
    expect.objectContaining({
      body: JSON.stringify({ failure: "consent_required" }),
      method: "POST",
    }),
  );
});

it("sends no Authorization header on the credential-free path and warns with the status when rejected", async () => {
  const fetchMock = stubFetch(400);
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

function stubFetch(status = 202) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

it("never posts to a relative URL when the access has no registry origin", async () => {
  const fetchMock = stubFetch();
  const { clearRegistryDiagnosticOutbox, sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");
  clearRegistryDiagnosticOutbox();
  access = { baseUrl: "", token: "scoped", workspaceId: "ws-a" };
  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {});
  expect(fetchMock).not.toHaveBeenCalled();
});

it("reads the trace id from a 401 body that is valid JSON with trace_id", () => {
  expect(registryTraceId('{"trace_id":"abc123"}')).toBe("abc123");
});

it("reads no trace id from a 401 body that is not JSON", () => {
  expect(registryTraceId("<html>Unauthorized</html>")).toBeNull();
});

it("reads no trace id from a 401 body that has no trace_id", () => {
  expect(registryTraceId('{"error":"unauthorized"}')).toBeNull();
});
