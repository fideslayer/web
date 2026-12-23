import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import NotApplicableClient from "../../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";
import { I18nProvider } from "../../../../i18n";
import { useGateVerdictState } from "../runs/[runId]/verdict/run-verdict-gate";

const { notFoundMock } = vi.hoisted(() => ({ notFoundMock: vi.fn() }));
const sha = "a".repeat(40);
const base = "https://registry.test/api/v1/systems/sys-1";
const gateUrl = `${base}/pr-validations?sha=${sha}`;
const naUrl = `${base}/pr-validations/not-applicable?pr_number=7&sha=${sha}`;
const linked = [{ repository_id: "123", repository: "acme/web" }];
const missing = "No not-applicable record passes this commit.";
const gateError =
  "The registry verdict could not be loaded. Reload the page to try again.";
let search = "";
let listAnswer: () => Response = () => Response.json(linked);
let naAnswer: () => Response = () =>
  Response.json({ reason: "r", head_sha: sha });
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../AppHeader/AppHeader", () => ({ AppHeader: () => null }));
vi.mock(
  "../../../../registry/registry-access",
  async (importActual) => ({
    ...(await importActual<
      typeof import("../../../../registry/registry-access")
    >()),
    getRegistryAccess: () =>
      Promise.resolve({ baseUrl: "https://registry.test", token: null }),
  }),
);

function Probe() {
  useGateVerdictState("sys-1");
  return null;
}

function answer(url: string): Response {
  if (url.endsWith("/github-repositories")) return listAnswer();
  if (url.includes("/not-applicable")) return naAnswer();
  return Response.json({ status: "passed", run_id: "run-1", coverage: [] });
}

const urls = () => fetchMock.mock.calls.map(([url]) => String(url));
const lists = () =>
  urls().filter((url) => url.endsWith("/github-repositories"));
const hasId = () => urls().some((url) => url.includes("repository_id"));
const withId = [`${gateUrl}&repository_id=123`, `${naUrl}&repository_id=123`];

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = "";
  listAnswer = () => Response.json(linked);
  naAnswer = () => Response.json({ reason: "r", head_sha: sha });
  notFoundMock.mockReset();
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

function mount(client = newClient(), withProbe = true) {
  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale="en">
        {withProbe && <Probe />}
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

test("(a) the matching linked repository sends its id on both URLs", async () => {
  search = `repository=ACME/Web&pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() =>
    expect(urls()).toEqual(expect.arrayContaining(withId)),
  );
  expect(lists()).toHaveLength(1);
});

test("(a) with no repository the gate URL is the old one and no list is asked", async () => {
  search = `pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() => expect(urls()).toContain(gateUrl));
  expect(lists()).toEqual([]);
  expect(hasId()).toBe(false);
});

test("(b) a failed list is asked again on remount, then sends the id", async () => {
  listAnswer = () => new Response("boom", { status: 500 });
  search = `repository=acme/web&pr=7&sha=${sha}`;
  const client = newClient();
  mount(client);
  await vi.waitFor(() => expect(urls()).toContain(gateUrl));
  expect(hasId()).toBe(false);

  root.unmount();
  root = createRoot(container);
  listAnswer = () => Response.json(linked);
  mount(client);
  await vi.waitFor(() =>
    expect(urls()).toEqual(expect.arrayContaining(withId)),
  );
  expect(lists()).toHaveLength(2);
});

test.each([
  [404, missing, gateError],
  [500, gateError, missing],
])("(c) a not-applicable answer of %i shows the right line", async (status, shown, hidden) => {
  naAnswer = () => new Response("boom", { status });
  search = `repository=acme/web&pr=7&sha=${sha}`;
  mount(undefined, false);
  await vi.waitFor(() => expect(container.textContent).toContain(shown));
  expect(container.textContent).not.toContain(hidden);
});

test("(d) an invalid link calls notFound and asks for no not-applicable record", async () => {
  search = `repository=acme/web&sha=${sha}`;
  mount(undefined, false);
  await vi.waitFor(() => expect(notFoundMock).toHaveBeenCalled());
  expect(urls().some((url) => url.includes("not-applicable"))).toBe(false);
});
