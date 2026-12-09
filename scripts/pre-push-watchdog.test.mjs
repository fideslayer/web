import assert from "node:assert/strict";
import { test } from "vitest";
import { isHung, watchdogReport } from "./pre-push-watchdog.mjs";

const running = [
  { name: "knip", started: 1000 },
  { name: "wcag-audit", started: 100 },
];

test("an idle host fails the push and names the slowest running steps", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 2,
    cores: 12,
  });
  assert.equal(report.fail, true);
  assert.equal(
    report.text,
    "pre-push passed 600s and still runs: wcag-audit 900s, knip 0s",
  );
});

test("a loaded host only warns", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 40,
    cores: 12,
  });
  assert.equal(report.fail, false);
  assert.match(report.text, /^pre-push warning: .*load 40 on 12 cores$/);
});

test("the hard ceiling fails the push even on a loaded host", () => {
  const report = watchdogReport({
    running,
    now: 1000,
    budget: 600,
    load: 67,
    cores: 10,
    atCeiling: true,
  });
  assert.equal(report.fail, true);
  assert.equal(
    report.text,
    "pre-push hit the hard ceiling of 1800s and still runs: wcag-audit 900s, knip 0s",
  );
});

test("containers idle for five minutes count as hung", () => {
  assert.equal(isHung(Array(10).fill(0.2)), true);
  assert.equal(isHung([50, ...Array(9).fill(0)]), false);
  assert.equal(isHung(Array(9).fill(0)), false);
  assert.equal(isHung([]), false);
});
