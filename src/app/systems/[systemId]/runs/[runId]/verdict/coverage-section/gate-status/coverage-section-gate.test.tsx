import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SERVICE_263 } from "../../../../../../../../stories/coverageData";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { CoverageSection } from "../CoverageSection";

let gate: {
  data?: { status?: string; run_id?: string; coverage?: unknown[] | null };
  isError?: boolean;
  error?: unknown;
} = {};
let run: { status: string } | undefined;
let otherRun: { status: string } | undefined;
let evidenceError: unknown = undefined;
let startError: unknown = undefined;
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams("sha=" + "a".repeat(40)),
}));
vi.mock("../../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
}));
vi.mock("../../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("../../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: (id: string) => {
    const read = id === "r1" ? run : otherRun;
    return {
      data: read && { run: read, artifact_manifest: [] },
      isError: evidenceError !== undefined,
      error: evidenceError,
    };
  },
  useRunQuery: () => ({ data: undefined }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("../../RunVerdictPage", () => ({
  RunVerdictPage: () => <p data-mock="older-verdict-page" />,
}));
vi.mock("../coverage-queries", async (importActual) => ({
  ...(await importActual<typeof import("../coverage-queries")>()),
  useCoverageQuery: () => gate,
  useStartMissingRuns: () => ({
    isPending: false,
    mutate: () => undefined,
    isError: startError !== undefined,
    error: startError,
  }),
}));

describe("CoverageSection gate states", () => {
  beforeEach(() => {
    gate = {};
    run = undefined;
    otherRun = undefined;
    evidenceError = undefined;
    startError = undefined;
  });

  it("shows neither word while the run is unknown, it shows an error", () => {
    gate = {
      data: { status: "pending", run_id: "r1", coverage: AUTH_SERVICE_263 },
    };
    run = { status: "mystery" };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).not.toContain("PENDING</h1>");
    expect(html).not.toContain("RUNNING</h1>");
    expect(html).not.toContain(">NO-GO</h1>");
    expect(html).toContain("Reload the page");
    expect(html).not.toContain("could not be loaded");
  });

  it("shows an error for a gate status it does not know", () => {
    gate = { data: { status: "weird", coverage: AUTH_SERVICE_263 } };
    run = { status: "done" };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Reload the page");
    expect(html).toContain(">Reload page</button>");
    expect(html).not.toContain("could not be loaded");
    expect(html).not.toContain(">NO-GO</h1>");
  });

  it("shows RUNNING when the run the gate names still works", () => {
    gate = {
      data: { status: "pending", run_id: "r2", coverage: AUTH_SERVICE_263 },
    };
    run = { status: "done" };
    otherRun = { status: "running" };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      ">RUNNING</h1>",
    );
    otherRun = { status: "done" };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      ">PENDING</h1>",
    );
    otherRun = undefined;
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      'role="status"',
    );
  });

  it("shows a failed start of missing runs under the verdict and keeps its button", () => {
    gate = { data: { status: "not_covered", coverage: AUTH_SERVICE_263 } };
    startError = new ApiError("start failed", 503, "{}");
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Starting the missing runs failed");
    expect(html).toContain("Start 2 missing runs");
  });

  it.each(["failed", "rejected", "not_covered"])(
    "never shows GO for a %s gate with every area checked",
    (status) => {
      const checked = AUTH_SERVICE_263.map((item) => ({
        ...item,
        status: "checked",
      }));
      gate = { data: { status, coverage: checked } };
      const html = renderToStaticMarkup(<CoverageSection />);
      expect(html).toContain(">NO-GO</h1>");
      expect(html).not.toContain(">GO</h1>");
      gate = { data: { status: "approved", coverage: checked } };
      expect(renderToStaticMarkup(<CoverageSection />)).toContain(">GO</h1>");
    },
  );
});
