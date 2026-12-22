import { trace } from "@opentelemetry/api";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { captureProductAnalyticsEvent } from "../../../../product-analytics/product-analytics";
import { useGateVerdictState } from "../runs/[runId]/verdict/run-verdict-gate";

const sha = "a".repeat(40);
const verdictUrl = `https://registry.test/api/v1/systems/sys-1/pr-validations?sha=${sha}`;
const linked = [
  { system_id: "sys-1", repository_id: "123456", repository: "acme/web" },
];
let search = "";
let state: string | undefined;
let listReply: () => Promise<Response>;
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
  vi.spyOn(console, "error").mockImplementation(() => undefined);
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
  trace.disable();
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

test("retries a failed list and sends repository_id when the retry answers", async () => {
  search = `repository=acme/web&sha=${sha}`;
  const answers = [json(503, { error: "down" }), json(200, linked)];
  listReply = async () => answers.shift() ?? json(200, []);
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toHaveLength(2);
  expect(requestedUrls("/pr-validations")).toEqual([
    `${verdictUrl}&repository_id=123456`,
  ]);
});

test("sends the verdict without repository_id when every list try fails", async () => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = async () => json(500, { error: "down" });
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toHaveLength(3);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
  expect(console.error).toHaveBeenCalledExactlyOnceWith(
    "System repository list failed",
    {
      status: 500,
      cause: "http",
      trace_id: expect.stringMatching(/^[0-9a-f]{32}$/),
      span_id: expect.stringMatching(/^[0-9a-f]{16}$/),
    },
  );
  expect(captureProductAnalyticsEvent).toHaveBeenCalledExactlyOnceWith(
    "system_repository_list_failed",
  );
});

test("logs the span's own trace and span ids when a tracer provider is registered", async () => {
  trace.setGlobalTracerProvider(new WebTracerProvider());
  search = `repository=acme/web&sha=${sha}`;
  listReply = async () => json(500, { error: "down" });
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(console.error).toHaveBeenLastCalledWith(
    "System repository list failed",
    {
      status: 500,
      cause: "http",
      trace_id: expect.stringMatching(/^[0-9a-f]{32}$/),
      span_id: expect.stringMatching(/^[0-9a-f]{16}$/),
    },
  );
});

test("reports missing, not error, when the list fails and the registry has no run", async () => {
  search = `repository=acme/web&sha=${sha}`;
  fetchMock.mockImplementation(async (url: string) =>
    url.includes("/github-repositories")
      ? json(500, { error: "down" })
      : json(404, { reason: "no_run" }),
  );
  mount();
  await vi.waitFor(() => expect(state).toBe("missing"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(requestedUrls("/github-repositories")).toHaveLength(3);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
});
