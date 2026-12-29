import type { ReactElement, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { RunVerdictPage } from "../RunVerdictPage";

type Read = {
  data?: unknown;
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  errorUpdatedAt?: number;
  refetch: () => void;
};

const refetch = vi.fn();
let read: Read;

vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en", t: (key: string) => key }),
}));
vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("../header/VerdictHeader", () => ({
  VerdictHeader: () => null,
}));
vi.mock("../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: () => read,
}));
vi.mock("../run-verdict-gate", () => ({
  useGateVerdictState: () => ({ kind: "idle" }),
}));
vi.mock("../../report/query/run-report-query", () => ({
  useRunReportQuery: () => ({ data: undefined, isPending: false }),
}));

// Effects are collected, not run, so renderWithEffects can run them in React's order.
let effects: Array<() => void> = [];
vi.mock("react", async (importActual) => ({
  ...(await importActual<typeof import("react")>()),
  useEffect: (effect: () => void) => {
    effects.push(effect);
  },
}));

/** Renders, then runs the collected effects in reverse: React runs a child effect before its parent's. */
function renderWithEffects(element: ReactElement): string {
  effects = [];
  const html = renderToStaticMarkup(element);
  for (const effect of effects.reverse()) effect();
  return html;
}

beforeEach(() => {
  read = { isPending: false, isError: true, refetch };
});

describe("RunVerdictPage without run evidence", () => {
  it("shows NO RUN when the registry answers 404", () => {
    read = {
      isPending: false,
      isError: true,
      error: new ApiError("no", 404, "{}"),
      refetch,
    };
    const html = renderToStaticMarkup(<RunVerdictPage />);
    expect(html).toContain("NO RUN");
  });

  it("shows the run details error with Try again on a 500", () => {
    read = {
      isPending: false,
      isError: true,
      error: new ApiError("boom", 500, "{}"),
      refetch,
    };
    const html = renderToStaticMarkup(<RunVerdictPage />);
    expect(html).toContain("The run details could not be loaded");
    expect(html).toContain("Try again");
    expect(html).not.toContain("NO RUN");
  });

  it.each([new ApiError("no", 401, "{}"), new ApiError("no", 403, "{}")])(
    "names the refusal but not the access title on a run details read",
    (error) => {
      read = { isPending: false, isError: true, error, refetch };
      const html = renderToStaticMarkup(<RunVerdictPage />);
      expect(html).toContain("The registry refused access.");
      expect(html).not.toContain("You cannot see this verdict");
    },
  );
});

describe("RunVerdictPage with run evidence", () => {
  it("keeps the page and shows one refresh error when a re-read fails", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const run = { id: "r1", status: "done", plan: null, steps: [] };
    read = {
      data: { run, artifact_manifest: [] },
      isPending: false,
      isError: true,
      error: new ApiError("boom", 500, "{}"),
      refetch,
    };
    const html = renderWithEffects(<RunVerdictPage />);
    expect(html).toContain("PENDING");
    expect(html).toContain(
      "The run details could not be refreshed. They may be old.",
    );
    expect(html).toContain("Try again");
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("shows the trace code that the refresh log holds", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const run = { id: "r1", status: "done", plan: null, steps: [] };
    read = {
      data: { run, artifact_manifest: [] },
      isPending: false,
      isError: true,
      error: new TypeError("Failed to fetch"),
      refetch,
    };
    const html = renderWithEffects(<RunVerdictPage />);
    const code = /Trace code ([A-Z0-9]+)/.exec(html)?.[1];
    expect(code).toMatch(/^[A-Z0-9]+$/);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      "[coverage] run details not refreshed",
      expect.objectContaining({ traceCode: code }),
    );
    spy.mockRestore();
  });
});
