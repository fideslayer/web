import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { AUTH_SERVICE_263 } from "../../../../../../../stories/coverageData";
import { CoverageSection } from "./CoverageSection";

let gate: { data?: { coverage?: unknown[] | null } } = {};
type Start = {
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  mutate: () => undefined;
};
let start: Start = {
  isPending: false,
  isError: false,
  mutate: () => undefined,
};
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams("sha=" + "a".repeat(40)),
}));
vi.mock("../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en", t: (key: string) => key }),
}));
vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: () => ({ data: undefined }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("../../../../repository-list-notice/repository-list-notice", () => ({
  RepositoryListNotice: () => <p data-mock="repository-list-notice" />,
  FailureNotice: (props: { textKey: string; failure: { kind: string } }) => (
    <p role="alert">{`${props.textKey}:${props.failure.kind}`}</p>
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

describe("CoverageSection", () => {
  beforeEach(() => {
    gate = {};
    start = { isPending: false, isError: false, mutate: () => undefined };
  });

  it.each([
    [new TypeError("Failed to fetch"), "network"],
    [new ApiError("bad flow", 400, ""), "refused"],
    [new ApiError("no", 401, ""), "access"],
    [new ApiError("down", 503, ""), "server"],
    [new TypeError("x is not a function"), "other"],
  ])("alerts with the cause when the start failed: %s", (error, kind) => {
    gate = { data: { coverage: AUTH_SERVICE_263 } };
    start = { isPending: false, isError: true, error, mutate: () => undefined };
    expect(renderToStaticMarkup(<CoverageSection />)).toContain(
      `ui.runVerdict.startFailed:${kind}`,
    );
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
});
