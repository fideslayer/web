#!/usr/bin/env node
// Stops the pre-push hook at its time budget instead of after the slowest step ends.
// Usage: pre-push-watchdog.mjs <running-dir> <hook-pid>. Each file in the running dir is
// named after a step and holds the epoch second the step began.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { availableParallelism, loadavg } from "node:os";
import { defaultBudgetSeconds } from "./pre-push-budget.mjs";

// The same shared-host rule as the end guard: load above the core count only warns.
export function watchdogReport({ running, now, budget, load, cores }) {
  const table = running
    .map((step) => ({ name: step.name, seconds: now - step.started }))
    .sort((left, right) => right.seconds - left.seconds)
    .map((step) => step.name + " " + step.seconds + "s");
  const overloaded = load > cores;
  const base =
    "pre-push passed " +
    budget +
    "s and still runs: " +
    (table.join(", ") || "none");
  return {
    fail: !overloaded,
    text: overloaded
      ? "pre-push warning: " +
        base +
        "; load " +
        load +
        " on " +
        cores +
        " cores"
      : base,
  };
}

function readRunning(directory) {
  return readdirSync(directory).map((name) => ({
    name,
    started: Number(readFileSync(join(directory, name), "utf8")),
  }));
}

function main() {
  const [directory, hookPid] = process.argv.slice(2);
  const budget = Number(
    process.env.PRE_PUSH_BUDGET_SECONDS ?? defaultBudgetSeconds,
  );
  setTimeout(() => {
    const report = watchdogReport({
      running: readRunning(directory),
      now: Math.floor(Date.now() / 1000),
      budget,
      load: loadavg()[1],
      cores: availableParallelism(),
    });
    console.error(report.text);
    if (report.fail) process.kill(Number(hookPid), "SIGTERM");
  }, budget * 1000);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
