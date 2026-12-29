import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../../../i18n";
import { evidence as sampleEvidence } from "../../../../../../../../stories/sampleEvidenceData";
import { useGateVerdictState } from "../../run-verdict-gate";
import { CoverageSection } from "../CoverageSection";

// AppHeader reads app state, which this test does not mount. The header is not under test.
vi.mock("../../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));

vi.mock(
  "../../../../../../../../auth/session/auth-session",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useAuthSession: () => ({ user: { sub: "u1", name: "Tester" } }),
  }),
);

const LOADING_TEXT = "Loading the verdict for this commit.";

let container: HTMLDivElement | undefined;
let root: Root | undefined;
let gateReads = 0;

afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("a commit with no run shows the older page with NO RUN and reads the gate a fixed few times", async () => {
  stubFetch({ status: 404, body: { error: "not found" } });
  mount();

  await vi.waitFor(() => expect(gateReads).toBeGreaterThan(0));
  await new Promise((resolve) => setTimeout(resolve, 500));

  await expect
    .element(page.getByRole("heading", { name: "NO RUN", exact: true }))
    .toBeVisible();
  expect(document.body.textContent).not.toContain(LOADING_TEXT);
  expect(gateReads).toBeLessThanOrEqual(2);
});

test("a commit with no run, run evidence readable: older page shows and the gate is read a fixed few times", async () => {
  stubFetch({ status: 200, body: sampleEvidence });
  mount();

  await vi.waitFor(() => expect(gateReads).toBeGreaterThan(0));
  await new Promise((resolve) => setTimeout(resolve, 500));

  await expect
    .element(page.getByRole("heading", { name: "GO", exact: true }))
    .toBeVisible();
  expect(document.body.textContent).not.toContain(LOADING_TEXT);
  expect(gateReads).toBeLessThanOrEqual(2);
});

test("without keepNoRun, a cached no_run is read again on a new mount", async () => {
  stubFetch({ status: 200, body: sampleEvidence });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  mount(<Probe />, client);
  await vi.waitFor(() => expect(gateReads).toBe(1));
  unmount();
  mount(<Probe />, client);
  await vi.waitFor(() => expect(gateReads).toBe(2));
});

// Reads the gate for s1 and renders nothing, so only the hook's read is under test.
function Probe() {
  useGateVerdictState("s1");
  return null;
}

function unmount() {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
}

function mount(
  element: ReactElement = <CoverageSection />,
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  }),
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale="en">
        <MemoryRouter
          initialEntries={["/systems/s1/runs/r1/verdict?sha=" + "a".repeat(40)]}
        >
          <Routes>
            <Route
              path="/systems/:systemId/runs/:runId/verdict"
              element={element}
            />
          </Routes>
        </MemoryRouter>
      </I18nProvider>
    </QueryClientProvider>,
  );
}

type Reply = { status: number; body: unknown };

// Answers the gate read with 404 no_run and counts it. The run evidence read gets `evidenceReply`.
function stubFetch(evidenceReply: Reply) {
  gateReads = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(
        String(input instanceof Request ? input.url : input),
        location.href,
      );
      if (url.pathname.endsWith("/pr-validations")) {
        gateReads += 1;
        return jsonReply({
          status: 404,
          body: { error: "no run", reason: "no_run" },
        });
      }
      if (url.pathname.endsWith("/evidence")) return jsonReply(evidenceReply);
      return jsonReply({ status: 404, body: { error: "not found" } });
    }),
  );
}

function jsonReply({ status, body }: Reply) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
