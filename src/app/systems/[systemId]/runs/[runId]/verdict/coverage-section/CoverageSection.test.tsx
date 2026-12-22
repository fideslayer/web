import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_SERVICE_263 } from "../../../../../../../stories/coverageData";
import { CoverageSection } from "./CoverageSection";

let gate: { data?: { status?: string; coverage?: unknown[] | null } } = {};
let run: { status: string } | undefined;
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
});
