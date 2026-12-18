import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MISS_263 } from "../../../../stories/missData";
import { MissPage } from "./MissPage";

let report: Record<string, unknown> = {};
let rerunData: { started: unknown[] } | undefined;
let actionFailed = false;
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", missId: "m1" }),
}));
vi.mock("../../../../i18n", () => ({
  useTranslation: () => ({ locale: "en" }),
}));
vi.mock("../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));
vi.mock("./miss-queries", () => ({
  useMissReport: () => report,
  useMissActions: () => ({
    apply: { isError: actionFailed, mutate: () => undefined },
    write: { isError: false, mutate: () => undefined },
    rerun: { isError: false, data: rerunData, mutate: () => undefined },
  }),
}));

describe("MissPage", () => {
  beforeEach(() => {
    report = {};
    rerunData = undefined;
    actionFailed = false;
  });

  it("shows a loading status while the report loads", () => {
    report = { isPending: true, isError: false };
    const html = renderToStaticMarkup(<MissPage />);
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading the miss report.");
  });

  it("shows a failed-read alert with a retry button", () => {
    report = { isPending: false, isError: true, refetch: () => undefined };
    const html = renderToStaticMarkup(<MissPage />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("The miss report could not be loaded.");
    expect(html).toContain("Try again");
  });

  it("shows the report, and how many re-runs started", () => {
    report = { isPending: false, isError: false, data: MISS_263 };
    rerunData = { started: [{}, {}] };
    const html = renderToStaticMarkup(<MissPage />);
    expect(html).toContain("Gmail turns addresses");
    expect(html).toContain("Started 2 re-runs.");
    expect(html).not.toContain("Loading the miss report.");
  });

  it("says when an action did not work", () => {
    report = { isPending: false, isError: false, data: MISS_263 };
    actionFailed = true;
    expect(renderToStaticMarkup(<MissPage />)).toContain(
      "That did not work. Try again.",
    );
  });
});
