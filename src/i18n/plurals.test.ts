import { expect, test } from "vitest";
import {
  accessReadinessForms,
  pluralKey,
  reviewArtifactsReadyForms,
} from "./plurals";

test("pluralKey picks one for 1 and other for 2 in English", () => {
  expect(pluralKey("en", 1, accessReadinessForms)).toBe(
    "ui.system.accessReadinessCount.one",
  );
  expect(pluralKey("en", 2, accessReadinessForms)).toBe(
    "ui.system.accessReadinessCount.other",
  );
});

test("pluralKey picks two for 2 in Hebrew", () => {
  expect(pluralKey("he", 2, reviewArtifactsReadyForms)).toBe(
    "ui.run.reviewArtifactsReady.two",
  );
});

test("pluralKey picks one for 1 in Hindi", () => {
  expect(pluralKey("hi", 1, reviewArtifactsReadyForms)).toBe(
    "ui.run.reviewArtifactsReady.one",
  );
});
