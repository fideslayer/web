import { SpanStatusCode, trace } from "@opentelemetry/api";
import {
  type ReadableSpan,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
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

const line = {
  kind: "server",
  status: 500,
  error: "ApiError",
  reason: "down",
};

test("sends no repository_id, records an error span and logs its trace ids", async () => {
  const ended: ReadableSpan[] = [];
  trace.setGlobalTracerProvider(
    new WebTracerProvider({
      spanProcessors: [
        {
          onStart: () => undefined,
          onEnd: (span) => ended.push(span),
          forceFlush: () => Promise.resolve(),
          shutdown: () => Promise.resolve(),
        },
      ],
    }),
  );
  search = `repository=acme/web&sha=${sha}`;
  listReply = async () => json(500, { error: "down" });
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toHaveLength(3);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
  const [span] = ended;
  expect(span.status.code).toBe(SpanStatusCode.ERROR);
  expect(span.attributes).toEqual({
    "http.request.method": "GET",
    "url.template": "/systems/{system_id}/github-repositories",
    "http.response.status_code": 500,
  });
  expect(console.error).toHaveBeenLastCalledWith(span.name, {
    ...line,
    trace_id: span.spanContext().traceId,
    span_id: span.spanContext().spanId,
  });
});

test.each([
  [new TypeError("Failed to fetch"), "network"],
  [new TypeError("x is not a function"), "other"],
])("logs the cause of a failure with no status: %s", async (error, kind) => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = () => Promise.reject(error);
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(console.error).toHaveBeenLastCalledWith(
    "system.repositories.list_failed",
    expect.objectContaining({ status: null, kind }),
  );
});
