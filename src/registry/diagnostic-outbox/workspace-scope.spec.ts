import { afterEach, expect, it, vi } from "vitest";

// Which queued diagnostics a token of one workspace may send.
type Access = { baseUrl: string; token: string; workspaceId?: string };
let access: Access | null = null;
let workspace: string | null = null;
const mintListeners = new Set<() => void>();
vi.mock("../registry-access", () => ({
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
    await import("../registry-diagnostic-outbox");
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
