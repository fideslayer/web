import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SERVICE_263 } from "../../../../../../../../stories/coverageData";
import { PLAN_263 } from "../../../../../../../../stories/coverage-fixtures/planData";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { CoverageSection } from "../CoverageSection";

let gate: { data?: { status?: string; coverage?: unknown[] } } = {};
let run: { status: string } | undefined;
let detail: { data?: unknown; isError?: boolean; error?: unknown } = {};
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
  useRunEvidenceQuery: () => ({
    data: run && { run, artifact_manifest: [] },
    isError: false,
    error: undefined,
  }),
  useRunQuery: () => detail,
}));
vi.mock("../proposal-queries", async (importActual) => ({
  ...(await importActual<typeof import("../proposal-queries")>()),
  useFlowDraft: () => ({
    data: {
      name: "Email renders in Gmail",
      instructions: "Open the invite in Gmail.",
      evidence_requirements: [{ step_key: "desktop", kind: "screenshot" }],
    },
  }),
  useProposalActions: () => ({
    accept: { isPending: false, isError: false, mutate: () => undefined },
    notApplicable: {
      isPending: false,
      isError: false,
      mutate: () => undefined,
    },
  }),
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
  useStartMissingRuns: () => ({ isPending: false, mutate: () => undefined }),
}));

describe("PlanSection in the verdict page", () => {
  beforeEach(() => {
    gate = { data: { status: "not_covered", coverage: AUTH_SERVICE_263 } };
    run = { status: "done" };
    detail = {};
  });

  it("shows the approved plan of the run, not PLANNING, when the evidence has no plan", () => {
    detail = { data: { status: "done", plan: PLAN_263 } };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Plan approved by the agent");
    expect(html).not.toContain("Planning");
  });

  it("shows PLANNING when the run has no saved plan", () => {
    detail = { data: { status: "done", plan: null } };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Planning");
  });

  it("shows the loading text, not PLANNING, while the run loads", () => {
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Loading the verdict for this commit.");
    expect(html).not.toContain("Planning");
  });

  it("shows an error with a retry, not PLANNING, when the run read fails", () => {
    detail = { isError: true, error: new ApiError("boom", 500, "") };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("The registry could not answer");
    expect(html).toContain(">Try again</button>");
    expect(html).not.toContain("Planning");
  });

  it("keeps the plan on screen when a later run read fails", () => {
    detail = {
      data: { status: "done", plan: PLAN_263 },
      isError: true,
      error: new ApiError("boom", 500, ""),
    };
    const html = renderToStaticMarkup(<CoverageSection />);
    expect(html).toContain("Plan approved by the agent");
    expect(html).not.toContain("The registry could not answer");
  });
});
