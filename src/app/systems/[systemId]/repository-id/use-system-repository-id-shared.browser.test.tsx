import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { captureProductAnalyticsEvent } from "../../../../product-analytics/product-analytics";
import { useRepositoryId } from "./use-system-repository-id";

let search = "";
let listStatus = 500;
let failedNow = false;
let lateFailed = false;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: vi.fn(),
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
function requestedLists() {
  return fetchMock.mock.calls
    .map((call) => String(call[0]))
    .filter((url) => url.includes("/github-repositories"));
}
function Probe() {
  failedNow = useRepositoryId("sys-1").failed;
  return null;
}
function Late() {
  lateFailed = useRepositoryId("sys-1").failed;
  return null;
}

let client: QueryClient;
let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = "repository=acme/web";
  client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
  failedNow = false;
  lateFailed = false;
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  fetchMock
    .mockReset()
    .mockImplementation(async () => json(listStatus, { error: "down" }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("a 404 from the list is a failure: it is not retried, and it is reported once", async () => {
  listStatus = 404;
  root.render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
  await vi.waitFor(() => expect(failedNow).toBe(true));
  expect(requestedLists()).toHaveLength(1);
  expect(console.error).toHaveBeenCalledExactlyOnceWith(
    "System repository list failed",
    expect.objectContaining({ status: 404, cause: "http" }),
  );
  expect(captureProductAnalyticsEvent).toHaveBeenCalledExactlyOnceWith(
    "system_repository_list_failed",
  );
});

test("a later mount shares the failed list: it neither fetches nor reports again", async () => {
  listStatus = 500;
  root.render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
  await vi.waitFor(() => expect(failedNow).toBe(true));
  const lists = requestedLists().length;
  const warnings = vi.mocked(console.error).mock.calls.length;
  const events = vi.mocked(captureProductAnalyticsEvent).mock.calls.length;
  root.render(
    <QueryClientProvider client={client}>
      <Probe />
      <Late />
    </QueryClientProvider>,
  );
  await vi.waitFor(() => expect(lateFailed).toBe(true));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(requestedLists()).toHaveLength(lists);
  expect(vi.mocked(console.error).mock.calls).toHaveLength(warnings);
  expect(captureProductAnalyticsEvent).toHaveBeenCalledTimes(events);
});
