import { MantineProvider } from "@mantine/core";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RunMetadataPage } from "./RunMetadataPage";
import { safeDecode, withSearch } from "./metadata-links";

let locale = "en";
let query: Record<string, unknown> = {};
vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "s1", runId: "r1" }),
  useSearchParams: () => new URLSearchParams("sha=abc"),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("../../../../../../../i18n", () => ({
  useTranslation: () => ({ locale }),
}));
vi.mock("../../../../../../queries/runDetails", () => ({
  useRunEvidenceQuery: () => query,
}));

const render = () =>
  renderToStaticMarkup(
    <MantineProvider>
      <RunMetadataPage />
    </MantineProvider>,
  );

describe("RunMetadataPage", () => {
  beforeEach(() => {
    locale = "en";
  });

  it("shows a loading status while the evidence loads", () => {
    query = { isPending: true, isError: false };
    const html = render();
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading run metadata");
  });

  it("shows an error alert when the request fails, in he too", () => {
    query = { isPending: false, isError: true };
    expect(render()).toContain("Run metadata did not load");
    locale = "he";
    const html = render();
    expect(html).toContain('role="alert"');
    expect(html).toContain("טעינת המטא-נתונים של ההרצה נכשלה");
  });

  it("shows an empty state when the run has no rows", () => {
    query = { isPending: false, isError: false, data: undefined };
    expect(render()).toContain("This run has no metadata yet.");
  });

  it("renders rows and a back link that keeps ?sha=", () => {
    query = {
      isPending: false,
      isError: false,
      data: { run: { id: "r1" }, logs: [], artifact_manifest: [] },
    };
    const html = render();
    expect(html).toContain("run-metadata-row");
    expect(html).toContain("/report?sha=abc");
  });
});

describe("route helpers", () => {
  it("withSearch appends a non-empty search only", () => {
    expect(withSearch("/r", "")).toBe("/r");
    expect(withSearch("/r", "sha=a")).toBe("/r?sha=a");
  });

  it("safeDecode keeps a malformed segment", () => {
    expect(safeDecode("a%20b")).toBe("a b");
    expect(safeDecode("%E0%A4%A")).toBe("%E0%A4%A");
  });
});
