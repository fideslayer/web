import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useGateVerdictState } from "../runs/[runId]/verdict/run-verdict-gate";

const sha = "a".repeat(40);
const verdictUrl = `https://registry.test/api/v1/systems/sys-1/pr-validations?sha=${sha}`;
let search = "";
let state: string | undefined;
let listReply: () => Promise<Response>;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../registry/registry-access")
  >()),
  getRegistryAccess: () =>
    Promise.resolve({ baseUrl: "https://registry.test", token: null }),
}));

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
function requestedUrls(part: string) {
  return fetchMock.mock.calls
    .map((call) => String(call[0]))
    .filter((url) => url.includes(part));
}
function Probe() {
  state = useGateVerdictState("sys-1").kind;
  return null;
}

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  state = undefined;
  vi.clearAllMocks();
  fetchMock
    .mockReset()
    .mockImplementation(async (url: string) =>
      url.includes("/github-repositories")
        ? listReply()
        : json(200, { status: "approved", run_id: "run_1" }),
    );
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 } },
  });
  root.render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
}

test("one repository with a failed list shows the verdict without repository_id", async () => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = async () => json(500, { error: "down" });
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
});

test("a 404 list from an older registry sends the verdict without repository_id", async () => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = async () => json(404, { error: "not found" });
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toHaveLength(1);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
});

test("many repositories with a failed list: the registry refusal is an error", async () => {
  search = `repository=acme/web&sha=${sha}`;
  fetchMock.mockImplementation(async (url: string) =>
    url.includes("/github-repositories")
      ? json(500, { error: "down" })
      : json(400, {
          error:
            "more than one linked repository has this commit; repository_id is required",
        }),
  );
  mount();
  await vi.waitFor(() => expect(state).toBe("error"));
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
});
