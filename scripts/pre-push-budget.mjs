#!/usr/bin/env node
// Fails the pre-push hook when a run exceeds its time budget, and names the slowest steps.
import { readFileSync } from "node:fs";
import { availableParallelism, loadavg } from "node:os";

export const defaultBudgetSeconds = 600;

// The elapsed time comes from the hook's wall clock. The step log only names the slow steps.
// Load above the core count means a shared host slowed the run, so the guard warns instead of failing.
export function budgetReport({ steps, elapsed, budget, load, cores }) {
  const sorted = [...steps].sort((left, right) => right.seconds - left.seconds);
  const table = sorted.map((step) => `${step.name} ${step.seconds}s`);
  const over = elapsed > budget;
  const overloaded = load > cores;
  const slowest = table.slice(0, 5).join(", ");
  const fail = over && !overloaded;
  let text = `pre-push took ${elapsed}s, budget ${budget}s`;
  if (over && overloaded) {
    // Stable line: the code and pr-handling programs read it to hand off to the pre-push program.
    text = `pre-push over budget: ${elapsed}s (load exempt); budget ${budget}s; load ${load} on ${cores} cores; slowest: ${slowest}`;
  } else if (over) {
    text = `${text}; slowest: ${slowest}`;
  }
  return { over, overloaded, fail, text, table };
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
  const report = budgetReport({
    steps,
    elapsed,
    budget,
    load: loadavg()[1],
    cores: availableParallelism(),
  });
  for (const line of report.table) console.log(line);
  console.log(report.text);
  if (report.over) {
    console.error(report.text);
    process.exitCode = report.fail ? 1 : 0;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
