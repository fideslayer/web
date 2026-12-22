import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useCoverageQuery, useStartMissingRuns } from "./coverage-queries";

const sha = "a".repeat(40);
let search = "";
let query: { isError: boolean; error: unknown } | undefined;
let startRun: () => Promise<unknown> = async () => undefined;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../../../../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: vi.fn(),
}));
vi.mock(
  "../../../../../../../registry/registry-access",
  async (importActual) => ({
    ...(await importActual<
      typeof import("../../../../../../../registry/registry-access")
    >()),
    getRegistryAccess: () =>
      Promise.resolve({ baseUrl: "https://registry.test", token: null }),
  }),
);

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
  query = useCoverageQuery("sys-1", sha);
  const mutation = useStartMissingRuns("sys-1", sha);
  startRun = () => mutation.mutateAsync();
  return null;
}

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = `repository=acme/web&sha=${sha}`;
  query = undefined;
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  fetchMock
    .mockReset()
    .mockImplementation(async (url: string) =>
      url.includes("/github-repositories")
        ? json(500, { error: "down" })
        : json(200, { started: [] }),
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

test("sends the coverage request without repository_id when the repository list failed", async () => {
  mount();
  await vi.waitFor(() =>
    expect(requestedUrls("/pr-validations")).toHaveLength(1),
  );
  expect(requestedUrls("/pr-validations")[0]).not.toContain("repository_id");
});

test("posts missing-runs without repository_id when the repository list failed", async () => {
  mount();
  await vi.waitFor(() =>
    expect(requestedUrls("/github-repositories")).toHaveLength(3),
  );
  await startRun();
  const posts = requestedUrls("/missing-runs");
  expect(posts).toHaveLength(1);
  expect(posts[0]).not.toContain("repository_id");
});

test("logs the status when starting missing runs fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  fetchMock.mockImplementation(async (url: string) =>
    url.includes("/github-repositories") || url.includes("/missing-runs")
      ? json(500, { error: "down" })
      : json(200, { started: [] }),
  );
  mount();
  await vi.waitFor(() =>
    expect(requestedUrls("/github-repositories")).toHaveLength(3),
  );
  await expect(startRun()).rejects.toThrow();
  expect(console.error).toHaveBeenCalledWith("Start missing runs failed", {
    status: 500,
  });
});
