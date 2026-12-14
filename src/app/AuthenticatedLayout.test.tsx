import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AuthenticatedLayout } from "./AuthenticatedLayout";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("./state", () => ({
  AppStateProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("./WorkspaceUrlSynchronizer", () => ({
  WorkspaceUrlSynchronizer: () => null,
}));
vi.mock("./AppShell", () => ({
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
});
