import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../../../../../../../api-client/apiClient";
import { GateForbidden } from "../coverage-queries";
import { CoverageErrorState } from "./CoverageStates";

vi.mock("../../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
}));
vi.mock("../../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));

describe("CoverageErrorState", () => {
  it("names the cause of a forbidden read", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new ApiError("no", 403, "{}")}
      />,
    );
    expect(html).toContain("You cannot see this verdict");
  });

  it("names a server failure apart from a network failure", () => {
    const server = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new ApiError("boom", 500, "{}")}
      />,
    );
    const network = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new TypeError("Failed to fetch")}
      />,
    );
    expect(server).toContain("The registry could not answer");
    expect(network).toContain("We could not reach the registry");
  });

  it("links home with no retry when the gate read is refused", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new GateForbidden("no access", 403, "{}")}
        onRetry={() => undefined}
      />,
    );
    expect(html).toContain('href="/"');
    expect(html).toContain("Nothing is lost on your side.");
    expect(html).not.toContain("Try again");
  });

  it("says that starting the missing runs failed", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="start missing runs"
        error={new ApiError("no access", 403, "{}")}
      />,
    );
    expect(html).toContain("Starting the missing runs failed");
  });

  it("names a run or commit the registry does not know", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new ApiError("no", 404, "{}")}
      />,
    );
    expect(html).toContain("The registry does not know this run or commit");
  });

  it("names the status of other registry failures", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new ApiError("odd", 422, "{}")}
      />,
    );
    expect(html).toContain("The registry answered with status 422");
  });

  it("does not call a bug a network failure", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new Error("bad shape")}
      />,
    );
    expect(html).toContain("The verdict could not be loaded");
    expect(html).not.toContain("We could not reach the registry");
  });

  it("shows the registry trace id from the error body", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={
          new ApiError("boom", 500, '{"error":"boom","trace_id":"abc123def"}')
        }
      />,
    );
    expect(html).toContain("Trace code abc123def");
  });

  it("says nothing is lost, in friendly words", () => {
    const html = renderToStaticMarkup(
      <CoverageErrorState
        operation="gate read"
        error={new ApiError("boom", 500, "{}")}
      />,
    );
    expect(html).toContain("Nothing is lost.");
  });
});
