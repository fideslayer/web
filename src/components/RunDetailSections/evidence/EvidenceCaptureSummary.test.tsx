import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../i18n";
import {
  apiOnlyArtifactSummary,
  partialArtifactSummary,
} from "../../../stories/evidence-fixtures/artifactSummaries";
import { EvidenceCaptureSummary } from "./EvidenceCaptureSummary";

function render(
  summary: Parameters<typeof EvidenceCaptureSummary>[0]["summary"],
) {
  return renderToStaticMarkup(
    <I18nProvider initialLocale="en">
      <EvidenceCaptureSummary summary={summary} />
    </I18nProvider>,
  );
}

describe("EvidenceCaptureSummary", () => {
  it("does not render not_applicable slots for an API-only flow", () => {
    const html = render(apiOnlyArtifactSummary);

    expect(html).toContain("Runtime trace");
    expect(html).toContain("Agent log");
    expect(html).not.toContain("Playwright trace");
    expect(html).not.toContain("Screenshots");
    expect(html).not.toContain("not_applicable");
  });

  it("renders nothing when every slot is not_applicable", () => {
    const html = render(
      apiOnlyArtifactSummary.filter((item) => item.status === "not_applicable"),
    );

    expect(html).toBe("");
  });

  it("still renders a missing screenshot slot for a browser flow", () => {
    const html = render(
      partialArtifactSummary("Browser run produced no screenshot."),
    );

    expect(html).toContain("Playwright trace");
    expect(html).toContain("Screenshots");
    expect(html).toContain("capture-item missing");
  });
});
