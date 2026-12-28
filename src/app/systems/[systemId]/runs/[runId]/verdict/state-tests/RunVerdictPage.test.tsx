import type { ReactNode } from "react";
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
});
