import { afterEach, expect, it, vi } from "vitest";

type Access = { baseUrl: string; token: string; workspaceId?: string };
let access: Access | null = null;
let workspace: string | null = null;
const mintListeners = new Set<() => void>();
vi.mock("./registry-access", () => ({
  activeRegistryWorkspaceId: () => workspace,
  currentRegistryAccess: () => access,
  onRegistryAccessMinted: (listener: () => void) => {
    mintListeners.add(listener);
  },
}));

afterEach(() => {
  access = null;
  workspace = null;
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

const scoped = (workspaceId: string) => ({
  baseUrl: "https://registry.test",
  token: "scoped",
  workspaceId,
});

function stubFetch(status = 202) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function queueThenMint(
  queuedIn: string | null,
  minted: ReturnType<typeof scoped>,
  authenticated: boolean,
) {
  const { clearRegistryDiagnosticOutbox, sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");
  clearRegistryDiagnosticOutbox();
  workspace = queuedIn;
  sendRegistryDiagnostic(
    "/api/v1/client-auth/diagnostics/attributed",
    {},
    authenticated,
  );
  access = minted;
  for (const listener of mintListeners) listener();
}

it("does not send an attributed event queued for another workspace", async () => {
  const fetchMock = stubFetch();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  await queueThenMint("ws-a", scoped("ws-b"), true);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledWith(
    "Auth diagnostic dropped: queued for another workspace",
  );
  warn.mockRestore();
});

it("does not send an attributed event queued with no workspace selected", async () => {
  const fetchMock = stubFetch();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  await queueThenMint(null, scoped("ws-a"), true);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledWith(
    "Auth diagnostic dropped: queued for another workspace",
  );
  warn.mockRestore();
});

it("sends an attributed event once a token for its workspace is minted", async () => {
  const fetchMock = stubFetch();
  await queueThenMint("ws-a", scoped("ws-a"), true);
  expect(fetchMock).toHaveBeenCalledOnce();
});

it("still sends an unauthenticated event queued in another workspace", async () => {
  const fetchMock = stubFetch();
  await queueThenMint("ws-a", scoped("ws-b"), false);
  expect(fetchMock).toHaveBeenCalledOnce();
});

it("never posts to a relative URL when the access has no registry origin", async () => {
  const fetchMock = stubFetch();
  const { clearRegistryDiagnosticOutbox, sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");
  clearRegistryDiagnosticOutbox();
  access = { baseUrl: "", token: "scoped", workspaceId: "ws-a" };
  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {});
  expect(fetchMock).not.toHaveBeenCalled();
});
