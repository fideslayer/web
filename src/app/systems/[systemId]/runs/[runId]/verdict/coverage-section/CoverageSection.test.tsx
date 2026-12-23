import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SERVICE_263 } from "../../../../../../../stories/coverageData";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { CoverageSection } from "./CoverageSection";

let gate: {
  data?: { status?: string; coverage?: unknown[] | null };
  isError?: boolean;
  error?: unknown;
} = {};
let run: { status: string } | undefined;
let evidenceError: unknown = undefined;
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams("sha=" + "a".repeat(40)),
}));
vi.mock("../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
}));
vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: () => ({
    data: run && { run, artifact_manifest: [] },
    isError: evidenceError !== undefined,
    error: evidenceError,
  }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("../RunVerdictPage", () => ({
  RunVerdictPage: () => <p data-mock="older-verdict-page" />,
}));
vi.mock("./coverage-queries", async (importActual) => ({
  ...(await importActual<typeof import("./coverage-queries")>()),
  useCoverageQuery: () => gate,
  useStartMissingRuns: () => ({ isPending: false, mutate: () => undefined }),
}));

describe("CoverageSection", () => {
  beforeEach(() => {
    gate = {};
    run = undefined;
    evidenceError = undefined;
  });

  it("keeps the older verdict page when the registry serves no coverage", () => {
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      "older-verdict-page",
    );
    gate = { data: { coverage: [] } };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      "older-verdict-page",
    );
  });

  it("opens on the coverage table when coverage is served", () => {
    gate = { data: { coverage: AUTH_SERVICE_263 } };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("NO-GO");
    expect(html).toContain("2 of 4 changed areas were never checked.");
    expect(html).toContain("Start 2 missing runs");
    expect(html).toContain("Report a miss found late");
    expect(html).toContain("/systems/s1/misses/new?sha=");
    expect(html).not.toContain("older-verdict-page");
  });

  it.each([
    ["running", "RUNNING"],
    ["done", "PENDING"],
  ])("shows no verdict while the gate is pending (%s run)", (status, word) => {
    gate = { data: { status: "pending", coverage: AUTH_SERVICE_263 } };
    run = { status };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain(`>${word}</h1>`);
    expect(html).not.toContain(">NO-GO</h1>");
    expect(html).toContain("2 of 4 changed areas are not checked yet.");
  });

  it.each([
    ["ready", "PENDING"],
    ["blocked", "PENDING"],
    ["initializing", "RUNNING"],
  ])("maps the %s run to %s while the gate is pending", (status, word) => {
    gate = { data: { status: "pending", coverage: AUTH_SERVICE_263 } };
    run = { status };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      `>${word}</h1>`,
    );
  });

  it("shows neither word while the run is unknown, it shows an error", () => {
    gate = { data: { status: "pending", coverage: AUTH_SERVICE_263 } };
    run = { status: "mystery" };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).not.toContain("PENDING</h1>");
    expect(html).not.toContain("RUNNING</h1>");
    expect(html).not.toContain(">NO-GO</h1>");
    expect(html).toContain("Trace code");
  });

  it("shows a loading state, not PENDING, before the evidence loads", () => {
    gate = { data: { status: "pending", coverage: AUTH_SERVICE_263 } };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Loading the verdict for this commit.");
    expect(html).not.toContain("PENDING");
  });

  it("shows an error with a trace code when the evidence read fails", () => {
    gate = { data: { status: "pending", coverage: AUTH_SERVICE_263 } };
    evidenceError = new ApiError("boom", 500, "");
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("The verdict could not be loaded");
    expect(html).toContain("Trace code");
    expect(html).not.toContain("PENDING");
  });

  it("shows an error, not stale coverage, when the gate read fails", () => {
    gate = {
      data: { status: "pending", coverage: AUTH_SERVICE_263 },
      isError: true,
      error: new ApiError("registry down", 503, "{}"),
    };
    run = { status: "running" };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("The verdict could not be loaded");
    expect(html).not.toContain("RUNNING</h1>");
    expect(html).not.toContain("NO-GO");
  });

  it("keeps the older verdict page when the gate has no run for the commit", () => {
    gate = {
      isError: true,
      error: new ApiError("no run", 404, '{"reason":"no_run"}'),
    };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      "older-verdict-page",
    );
  });

  it("shows an error for a gate status it does not know", () => {
    gate = { data: { status: "weird", coverage: AUTH_SERVICE_263 } };
    run = { status: "done" };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("The verdict could not be loaded");
    expect(html).not.toContain(">NO-GO</h1>");
  });
});
