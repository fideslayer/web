import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import NotApplicableClient from "../../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";
import { I18nProvider } from "../../../../i18n";
import { useGateVerdictState } from "../runs/[runId]/verdict/run-verdict-gate";

const { captureMock } = vi.hoisted(() => ({ captureMock: vi.fn() }));
const sha = "a".repeat(40);
const base = "https://registry.test/api/v1/systems/sys-1";
const listUrl = `${base}/github-repositories`;
const linked = [{ repository_id: "123", repository: "acme/web" }];
let search = "";
let listAnswer: () => Response = () => Response.json(linked);
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  notFound: () => undefined,
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: captureMock,
}));
vi.mock("../../../AppHeader/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("../../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../registry/registry-access")
  >()),
  getRegistryAccess: () =>
    Promise.resolve({ baseUrl: "https://registry.test", token: null }),
}));

function Probe() {
  useGateVerdictState("sys-1");
  return null;
}

function answer(url: string): Response {
  if (url === listUrl) return listAnswer();
  if (url.includes("/not-applicable"))
    return Response.json({ reason: "r", head_sha: sha });
  return Response.json({ status: "passed", run_id: "run-1", coverage: [] });
}

const urls = () => fetchMock.mock.calls.map(([url]) => String(url));
const listCalls = () => urls().filter((url) => url === listUrl).length;

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = "";
  listAnswer = () => Response.json(linked);
  captureMock.mockClear();
  fetchMock
    .mockReset()
    .mockImplementation(async (url: unknown) => answer(String(url)));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function newClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function mount(client = newClient()) {
  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale="en">
        <Probe />
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

test("(a) a linked name sends no event", async () => {
  search = `repository=ACME/Web&pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() => expect(listCalls()).toBe(1));
  await vi.waitFor(() =>
    expect(urls()).toContain(
      `${base}/pr-validations?sha=${sha}&repository_id=123`,
    ),
  );
  expect(captureMock).not.toHaveBeenCalled();
});

test("(b) a failed list sends one event, however many callers mount", async () => {
  listAnswer = () => new Response("boom", { status: 500 });
  search = `repository=acme/web&pr=7&sha=${sha}`;
  const client = newClient();
  mount(client);
  await vi.waitFor(() => expect(listCalls()).toBe(1));
  root.unmount();
  root = createRoot(container);
  mount(client);
  await vi.waitFor(() => expect(listCalls()).toBe(2));
  await vi.waitFor(() =>
    expect(captureMock).toHaveBeenCalledExactlyOnceWith(
      "system_repository_list_failed",
    ),
  );
});

test("(c) an unlinked name sends one event, however many mounts", async () => {
  search = `repository=acme/other&pr=7&sha=${sha}`;
  const client = newClient();
  mount(client);
  await vi.waitFor(() => expect(listCalls()).toBe(1));
  root.unmount();
  root = createRoot(container);
  mount(client);
  await vi.waitFor(() => expect(listCalls()).toBe(2));
  await vi.waitFor(() =>
    expect(captureMock).toHaveBeenCalledExactlyOnceWith(
      "system_repository_not_linked",
    ),
  );
});
