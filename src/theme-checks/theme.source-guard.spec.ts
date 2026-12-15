import { expect, it } from "vitest";
import {
  assertNoRawSharedControlDimensions,
  assertNoRawSharedElevation,
  assertNoRawSharedLayoutDimensions,
  assertNoRawSharedMotion,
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

it("rejects raw reusable motion decisions while allowing unrelated content", () => {
  expect(() =>
    assertNoRawSharedMotion(
      "fixture.css",
      ".button {\n  transition: opacity 160ms ease;\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedMotion(
      "fixture.css",
      ".chart {\n  background: linear-gradient(red, blue);\n}",
    ),
  ).not.toThrow();
});

it("rejects raw reusable elevation while allowing content-specific effects", () => {
  expect(() =>
    assertNoRawSharedElevation(
      "fixture.css",
      ".popover {\n  box-shadow: 0 0.75rem 1.875rem rgba(15, 23, 42, 0.18);\n}",
    ),
  ).toThrow("fixture.css:2");
  expect(() =>
    assertNoRawSharedElevation(
      "fixture.css",
      ".gauge {\n  box-shadow: 0 0 1rem rgba(125, 179, 255, 0.55);\n}",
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
