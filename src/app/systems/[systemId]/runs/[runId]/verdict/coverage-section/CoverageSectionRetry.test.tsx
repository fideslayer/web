import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { AUTH_SERVICE_263 } from "../../../../../../../stories/coverageData";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { CoverageSection } from "./CoverageSection";

let gate: { data?: { status: string; coverage: unknown[] } } = {};
let start: {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  mutate: () => void;
} = { isPending: false, isError: false, error: undefined, mutate: vi.fn() };
// The error view that the section renders; its onRetry is the Try again button.
let errorViewProps: { onRetry?: () => void } = {};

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
  useRunEvidenceQuery: () => ({ data: undefined }),
  useRunQuery: () => ({ data: undefined }),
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
  useStartMissingRuns: () => start,
}));
vi.mock("./error-state/CoverageStates", async (importActual) => {
  const actual =
    await importActual<typeof import("./error-state/CoverageStates")>();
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

beforeEach(() => {
  gate = { data: { status: "not_covered", coverage: AUTH_SERVICE_263 } };
  start = {
    isPending: false,
    isError: false,
    error: undefined,
    mutate: vi.fn(),
  };
});

it("starts the missing runs again on retry, and the error goes away on success", () => {
  start = {
    ...start,
    isError: true,
    error: new ApiError("boom", 500, ""),
  };
  expect(renderToStaticMarkup(<CoverageSection />)).toContain(
    "Starting the missing runs failed",
  );
  errorViewProps.onRetry?.();
  expect(start.mutate).toHaveBeenCalledTimes(1);
  start = { ...start, isError: false, error: undefined };
  expect(renderToStaticMarkup(<CoverageSection />)).not.toContain(
    "Starting the missing runs failed",
  );
});
