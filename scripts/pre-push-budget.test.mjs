import assert from "node:assert/strict";
import { test } from "vitest";
import { budgetReport } from "./pre-push-budget.mjs";

const steps = [
  { name: "lint", seconds: 120 },
  { name: "vitest", seconds: 80 },
  { name: "knip", seconds: 30 },
];

test("an over-budget run on an idle host fails and names the slowest steps", () => {
  const report = budgetReport({
    steps,
    elapsed: 601,
    budget: 600,
    load: 3,
    cores: 12,
  });
  assert.equal(report.fail, true);
  assert.equal(report.overloaded, false);
  assert.equal(
    report.text,
    "pre-push took 601s, budget 600s; slowest: lint 120s, vitest 80s, knip 30s",
  );
});

test("an over-budget run with load above the core count warns and passes", () => {
  const report = budgetReport({
    steps,
    elapsed: 917,
    budget: 600,
    load: 45.6,
    cores: 12,
  });
  assert.equal(report.fail, false);
  assert.equal(report.overloaded, true);
  assert.equal(
    report.text,
    "pre-push over budget: 917s (load exempt); budget 600s; load 45.6 on 12 cores; slowest: lint 120s, vitest 80s, knip 30s",
  );
});

test("an in-budget run passes under any load", () => {
  const report = budgetReport({
    steps,
    elapsed: 600,
    budget: 600,
    load: 45,
    cores: 12,
  });
  assert.equal(report.over, false);
  assert.equal(report.fail, false);
  assert.equal(
    report.text,
    "pre-push took 600s, budget 600s; slowest: lint 120s, vitest 80s, knip 30s",
  );
});

test("a lowered budget fails one second over the limit and passes at it", () => {
  const run = (elapsed) =>
    budgetReport({ steps, elapsed, budget: 100, load: 3, cores: 12 });
  assert.equal(run(101).fail, true);
  assert.equal(run(100).fail, false);
});

test("load equal to the core count still fails an over-budget run", () => {
  const report = budgetReport({
    steps,
    elapsed: 601,
    budget: 600,
    load: 12,
    cores: 12,
  });
  assert.equal(report.fail, true);
});
