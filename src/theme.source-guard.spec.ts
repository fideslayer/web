import { expect, it } from "vitest";
import {
  assertNoRawSharedLayoutDimensions,
  assertNoRawSharedStrokeWidths,
} from "./theme.source-guard";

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

it("rejects raw shared stroke widths while allowing directional geometry", () => {
  expect(() =>
    assertNoRawSharedStrokeWidths(
      "fixture.css",
      ".card {\n  border: 1px solid black;\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedStrokeWidths(
      "fixture.css",
      ".arrow {\n  border-width: 0 7px 7px;\n}",
    ),
  ).not.toThrow();
});
