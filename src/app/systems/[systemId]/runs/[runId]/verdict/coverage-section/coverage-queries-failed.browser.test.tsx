import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  RepositoryIdUnavailableError,
  useCoverageQuery,
  useStartMissingRuns,
} from "./coverage-queries";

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

test("sends no coverage request when the repository list failed, and the query is in error", async () => {
  mount();
  await vi.waitFor(() => expect(query?.isError).toBe(true));
  expect(query?.error).toBeInstanceOf(RepositoryIdUnavailableError);
  expect(requestedUrls("/pr-validations")).toEqual([]);
});

test("rejects a start-missing-runs request when the repository list failed, and sends no POST", async () => {
  mount();
  await vi.waitFor(() => expect(query?.isError).toBe(true));
  await expect(startRun()).rejects.toBeInstanceOf(RepositoryIdUnavailableError);
  expect(requestedUrls("/missing-runs")).toEqual([]);
});
