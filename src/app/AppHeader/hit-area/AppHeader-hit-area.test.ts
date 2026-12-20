import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (name: string) =>
  readFileSync(join(__dirname, "..", name), "utf8");

// WCAG 2.2 SC 2.5.8 asks for a 24 px target; the real size is measured in the browser flow.
describe("AppHeader touch targets", () => {
  it("defines the hit size as 1.5rem (24 px)", () => {
    expect(read("AppHeader.css")).toMatch(/--app-header-hit-size:\s*1\.5rem;/);
  });

  it("gives the header buttons a minimum hit area", () => {
    const controls = read("AppHeader-controls.css");
    expect(controls).toMatch(/min-height:\s*var\(--app-header-hit-size\)/);
    expect(controls).toMatch(/min-width:\s*var\(--app-header-hit-size\)/);
  });

  it("gives the brand link a minimum height", () => {
    expect(read("AppHeader.css")).toMatch(
      /\.app-header-brand,[^{]*\{[^}]*min-height:\s*var\(--app-header-hit-size\)/,
    );
  });

  it("keeps the brand link 24 px wide when the header is narrow", () => {
    expect(read("AppHeader.css")).toMatch(
      /\.app-header-brand \{[^}]*flex:\s*none;[^}]*min-width:\s*var\(--app-header-hit-size\)/,
    );
  });
});
