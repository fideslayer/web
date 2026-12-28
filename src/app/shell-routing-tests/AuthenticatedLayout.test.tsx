import { readFile } from "node:fs/promises";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AuthenticatedLayout } from "../authenticated-shell/AuthenticatedLayout";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("../state", () => ({
  AppStateProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("../authenticated-shell/WorkspaceUrlSynchronizer", () => ({
  WorkspaceUrlSynchronizer: () => null,
}));
vi.mock("../AppShell", () => ({
  AppShell: ({ children }: { children: ReactNode }) => (
    <div data-shell>{children}</div>
  ),
}));

const render = (path: string) => {
  pathname = path;
  return renderToStaticMarkup(
    <AuthenticatedLayout>
      <i />
    </AuthenticatedLayout>,
  );
};

describe("AuthenticatedLayout", () => {
  it("drops the app shell on gate pages but keeps the favicons", () => {
    const html = render("/systems/s1/no-run");
    expect(html).not.toContain("data-shell");
    expect(html).toContain("<main><i></i></main>");
    expect(html).toContain("apple-touch-icon");
  });

  it("keeps the app shell elsewhere", () => {
    expect(render("/systems/s1")).toContain("data-shell");
  });

  it("draws the one shared AppHeader in the app shell and the copy button only on gate pages", async () => {
    const read = (path: string) =>
      readFile(new URL(path, import.meta.url), "utf8");
    expect(await read("../AppShell.tsx")).toContain("<AppHeader");
    expect(await read("../AppHeader/AppHeader.tsx")).toContain("onCopy ? (");
    expect(await read("../AppShell.tsx")).not.toContain("<NavbarControls");
  });
});
