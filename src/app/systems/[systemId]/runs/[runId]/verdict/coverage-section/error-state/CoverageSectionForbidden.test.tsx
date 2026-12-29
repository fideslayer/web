import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { CoverageSection } from "../CoverageSection";
import { GateForbidden } from "../coverage-queries";
import { verdictErrorLogFields } from "./coverage-error-cause";

let gate: { isError: boolean; error?: unknown } = { isError: false };
const start = {
  isPending: false,
  isError: false,
  error: undefined,
  mutate: vi.fn(),
};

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
  useRunEvidenceQuery: () => ({ data: undefined }),
}));
vi.mock("../../RunVerdictPage", () => ({
  RunVerdictPage: () => <p data-mock="older-verdict-page" />,
}));
vi.mock("../coverage-queries", async (importActual) => ({
  ...(await importActual<typeof import("../coverage-queries")>()),
  useCoverageQuery: () => gate,
  useStartMissingRuns: () => start,
}));

beforeEach(() => {
  gate = { isError: false };
});

it("says the System cannot be opened, with a home link and no retry, on a 403", () => {
  gate = { isError: true, error: new GateForbidden("no access", 403, "{}") };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("This System cannot be opened");
  expect(html).toContain('href="/"');
  expect(html).not.toContain("Try again");
  expect(html).not.toContain("Reload page");
});

it("shows the registry trace code, the owner step and a friendly line on a 403", () => {
  gate = {
    isError: true,
    error: new GateForbidden("no access", 403, '{"trace_id":"tr-403"}'),
  };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("Trace code tr-403");
  expect(html).toContain("Ask the owner of this system for access");
  expect(html).toContain("Nothing is lost on your side.");
});

it("logs the status, the operation and the trace code of a failed read", () => {
  const error = new ApiError("no access", 403, '{"trace_id":"tr-403"}');
  expect(verdictErrorLogFields("gate read", error, "LOCAL", undefined)).toEqual(
    {
      traceCode: "tr-403",
      trace_id: "tr-403",
      span_id: null,
      operation: "gate read",
      status: 403,
    },
  );
});

it("keeps the retry view for a 500", () => {
  gate = { isError: true, error: new ApiError("boom", 500, "{}") };
  const html = renderToStaticMarkup(<CoverageSection />);
  expect(html).toContain("The registry could not answer");
  expect(html).toContain("Try again");
  expect(html).not.toContain("This System cannot be opened");
});
