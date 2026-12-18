import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../../../../../i18n";
import { VerdictHeader } from "./VerdictHeader";

vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: ({ promptPreview }: { promptPreview: ReactNode }) => (
    <header>{promptPreview}</header>
  ),
}));

describe("VerdictHeader", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("previews the exact prompt the button copies, with the run and the PR line", () => {
    vi.stubGlobal("location", { origin: "https://app.test" });
    const html = renderToStaticMarkup(
      <I18nProvider initialLocale="en">
        <VerdictHeader
          runHref="/systems/s1/runs/r9"
          runId="r9"
          target="PR #718 · head a1b2c3d"
        />
      </I18nProvider>,
    );
    expect(html).toContain(
      "Open the FidesLayer run r9 and check its verdict: https://app.test/systems/s1/runs/r9",
    );
    expect(html).toContain("opens run r9");
    expect(html).toContain("PR #718 · head a1b2c3d");
    expect(html).toContain("Click to copy");
  });
});
