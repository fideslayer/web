import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { captureProductAnalyticsEvent } from "../../../product-analytics/product-analytics";
import { useGateVerdictState } from "./runs/[runId]/verdict/run-verdict-gate";

const sha = "a".repeat(40);
const verdictUrl = `https://registry.test/api/v1/systems/sys-1/pr-validations?sha=${sha}`;
let search = "";
let state: string | undefined;
let listReply: Promise<Response>;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: vi.fn(),
}));
vi.mock("../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<typeof import("../../../registry/registry-access")>()),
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
        ? listReply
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
  root.render(
    <QueryClientProvider client={new QueryClient()}>
      <Probe />
    </QueryClientProvider>,
  );
}

test("waits for the list, then sends repository_id with the verdict request", async () => {
  search = `repository=Acme/Web&sha=${sha}`;
  let answerList: (response: Response) => void = () => undefined;
  listReply = new Promise((resolve) => (answerList = resolve));
  mount();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(requestedUrls("/pr-validations")).toEqual([]);
  expect(state).toBe("loading");
  answerList(
    json(200, [
      { system_id: "sys-1", repository_id: "123456", repository: "acme/web" },
    ]),
  );
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/pr-validations")).toEqual([
    `${verdictUrl}&repository_id=123456`,
  ]);
});

test("sends the verdict request without repository_id when the list answers 404", async () => {
  search = `repository=acme/web&sha=${sha}`;
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  listReply = Promise.resolve(json(404, { error: "not found" }));
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toHaveLength(1);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
  expect(captureProductAnalyticsEvent).toHaveBeenCalledExactlyOnceWith(
    "system_repository_list_failed",
  );
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    "System repository list failed",
    {
      status: 404,
      cause: "http",
    },
  );
});

test("shows the gate error when the list answers 403, and sends no repository_id", async () => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = Promise.resolve(json(403, { error: "forbidden" }));
  mount();
  await vi.waitFor(() =>
    expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]),
  );
  await vi.waitFor(() => expect(state).toBe("error"));
  expect(requestedUrls("/github-repositories")).toHaveLength(1);
  expect(captureProductAnalyticsEvent).toHaveBeenCalledExactlyOnceWith(
    "system_repository_list_failed",
  );
});

test("sends the verdict request without repository_id when the name is not linked", async () => {
  search = `repository=acme/web&sha=${sha}`;
  listReply = Promise.resolve(
    json(200, [
      { system_id: "sys-1", repository_id: "654321", repository: "acme/api" },
    ]),
  );
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
  expect(captureProductAnalyticsEvent).toHaveBeenCalledExactlyOnceWith(
    "system_repository_not_linked",
  );
});

test("requests no list and sends no repository_id when the URL has no repository", async () => {
  search = `sha=${sha}`;
  mount();
  await vi.waitFor(() => expect(state).toBe("verdict"));
  expect(requestedUrls("/github-repositories")).toEqual([]);
  expect(requestedUrls("/pr-validations")).toEqual([verdictUrl]);
});
