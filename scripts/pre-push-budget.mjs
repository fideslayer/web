#!/usr/bin/env node
// Fails the pre-push hook when a run exceeds its time budget, and names the slowest steps.
import { readFileSync } from "node:fs";

export const defaultBudgetSeconds = 600;

// The elapsed time comes from the hook's wall clock. The step log only names the slow steps.
export function budgetReport({ steps, elapsed, budget }) {
  const sorted = [...steps].sort((left, right) => right.seconds - left.seconds);
  const table = sorted.map((step) => `${step.name} ${step.seconds}s`);
  const over = elapsed > budget;
  const slowest = table.slice(0, 5).join(", ");
  const text = over
    ? `pre-push took ${elapsed}s, budget ${budget}s; slowest: ${slowest}`
    : `pre-push took ${elapsed}s, budget ${budget}s`;
  return { over, text, table };
}

export function parseStepLog(content) {
  return content
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [seconds, ...name] = line.split(" ");
      return { name: name.join(" "), seconds: Number(seconds) };
    });
}

function main() {
  const [logPath, elapsedText] = process.argv.slice(2);
  const budget = Number(
    process.env.PRE_PUSH_BUDGET_SECONDS ?? defaultBudgetSeconds,
  );
  const elapsed = Number(elapsedText);
  if (!Number.isFinite(budget) || !Number.isFinite(elapsed)) {
    console.error(
      "pre-push budget: PRE_PUSH_BUDGET_SECONDS and elapsed must be numbers",
    );
    process.exitCode = 2;
    return;
  }
  const steps = parseStepLog(readFileSync(logPath, "utf8"));
  const report = budgetReport({ steps, elapsed, budget });
  for (const line of report.table) console.log(line);
  console.log(report.text);
  if (report.over) {
    console.error(report.text);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
