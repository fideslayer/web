import { expect, it } from "vitest";
import { assertNoRawSharedLayoutDimensions } from "./theme.source-guard";

it("rejects raw shared layout dimensions while allowing intrinsic geometry", () => {
  expect(() =>
    assertNoRawSharedLayoutDimensions(
      "fixture.css",
      ".card {\n  padding: 1rem;\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedLayoutDimensions(
      "fixture.css",
      "@media (max-width: 48rem) { .card { width: 18rem; } }",
    ),
  ).not.toThrow();
});
