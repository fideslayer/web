import { expect, it } from "vitest";
import {
  assertNoRawSharedControlDimensions,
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

it("rejects raw reusable control and icon dimensions", () => {
  expect(() =>
    assertNoRawSharedControlDimensions(
      "fixture.css",
      ".button {\n  min-height: 2.75rem;\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedControlDimensions(
      "fixture.css",
      ".chart {\n  stroke-width: 2rem;\n}",
    ),
  ).not.toThrow();
});

it("rejects raw reusable control and icon dimensions", () => {
  expect(() =>
    assertNoRawSharedControlDimensions(
      "fixture.css",
      ".button {\n  min-height: 2.75rem;\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedControlDimensions(
      "fixture.css",
      ".chart {\n  stroke-width: 2rem;\n}",
    ),
  ).not.toThrow();
});
