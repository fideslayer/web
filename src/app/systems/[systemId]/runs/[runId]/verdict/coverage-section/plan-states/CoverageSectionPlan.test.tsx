import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { AUTH_SERVICE_263 } from "../../../../../../../../stories/coverageData";
import { PLAN_263 } from "../../../../../../../../stories/coverage-fixtures/planData";
import { CoverageSection } from "../CoverageSection";

type Read = {
  data?: unknown;
  isError: boolean;
  error?: unknown;
  refetch: () => void;
};

const refetch = vi.fn();
let gate: { data?: unknown } = {};
let read: Read = { isError: false, refetch };
// The error view that the section renders; its onRetry is the Try again button.
let errorViewProps: { onRetry?: () => void } = {};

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
  useRunEvidenceQuery: () => read,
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
vi.mock("../error-state/CoverageStates", async (importActual) => {
  const actual =
    await importActual<typeof import("../error-state/CoverageStates")>();
  return {
    ...actual,
    CoverageErrorState: (
      props: Parameters<typeof actual.CoverageErrorState>[0],
    ) => {
      errorViewProps = props;
      return actual.CoverageErrorState(props);
    },
  };
});

const evidence = (plan: unknown) => ({
  run: { id: "run-example", status: "done", plan, steps: [] },
  artifact_manifest: [],
});

beforeEach(() => {
  refetch.mockClear();
  gate = { data: { status: "not_covered", coverage: AUTH_SERVICE_263 } };
  read = { data: evidence(PLAN_263), isError: false, refetch };
  errorViewProps = {};
});

it("shows the approved plan once the run details are read", () => {
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Plan approved by the agent");
  expect(html).not.toContain("Planning");
});

it("shows PLANNING when the run has no plan", () => {
  read = { data: evidence(null), isError: false, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Planning");
});

it("shows no PLANNING while the run details load", () => {
  read = { data: undefined, isError: false, refetch };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).not.toContain("Planning");
  expect(html).not.toContain("The run details could not be loaded");
});

it("shows the run details error and no PLANNING when the read fails", () => {
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The run details could not be loaded");
  expect(html).toContain("Try again");
  expect(html).not.toContain("The verdict could not be loaded");
  expect(html).not.toContain("Planning");
});

it("keeps the approved plan and shows the error after a failed re-read", () => {
  read = {
    data: evidence(PLAN_263),
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Plan approved by the agent");
  expect(html).toContain("The run details could not be loaded");
});

it("reads the run again when Try again is pressed", () => {
  read = {
    data: undefined,
    isError: true,
    error: new ApiError("boom", 500, ""),
    refetch,
  };
  renderToStaticMarkup(<CoverageSection />);
  errorViewProps.onRetry?.();
  expect(refetch).toHaveBeenCalledTimes(1);
});
