#!/usr/bin/env node
// Stops the pre-push hook instead of letting it run past its limits.
// Usage: pre-push-watchdog.mjs <running-dir> <hook-pid>. Each file in the running dir is
// named after a step and holds the epoch second the step began.
//   - At the budget: names the running steps and stops the hook, unless the host is loaded.
//   - At the hard ceiling (3x budget): stops the hook even on a loaded host.
//   - A container the hook started that uses no CPU for 5 minutes: stops the hook as hung.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { availableParallelism, loadavg } from "node:os";
import { defaultBudgetSeconds } from "./pre-push-budget.mjs";

export const ceilingFactor = 3;
export const hungSeconds = 300;
const sampleSeconds = 30;

function runningTable(running, now) {
  return (
    running
      .map((step) => ({ name: step.name, seconds: now - step.started }))
      .sort((left, right) => right.seconds - left.seconds)
      .map((step) => step.name + " " + step.seconds + "s")
      .join(", ") || "none"
  );
}

// The same shared-host rule as the end guard: load above the core count only warns,
// until the hard ceiling, which no load excuses.
export function watchdogReport({
  running,
  now,
  budget,
  load,
  cores,
  atCeiling = false,
}) {
  const table = runningTable(running, now);
  if (atCeiling) {
    return {
      fail: true,
      text:
        "pre-push hit the hard ceiling of " +
        budget * ceilingFactor +
        "s and still runs: " +
        table,
    };
  }
  const overloaded = load > cores;
  const base = "pre-push passed " + budget + "s and still runs: " + table;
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

// cpuSamples: one total CPU percent per sample of the containers the hook started, oldest
// first. Hung means a full window of samples, all idle. No container gives no samples.
export function isHung(cpuSamples, { sampleEvery = sampleSeconds } = {}) {
  const needed = Math.ceil(hungSeconds / sampleEvery);
  const window = cpuSamples.slice(-needed);
  return window.length === needed && window.every((cpu) => cpu < 1);
}

function readRunning(directory) {
  return readdirSync(directory).map((name) => ({
    name,
    started: Number(readFileSync(join(directory, name), "utf8")),
  }));
}

function docker(args) {
  try {
    return execFileSync("docker", args, {
      encoding: "utf8",
      timeout: 20000,
    })
      .split("\n")
      .filter(Boolean);
  } catch {
    return [];
  }
}

function main() {
  const [directory, hookPid] = process.argv.slice(2);
  const budget = Number(
    process.env.PRE_PUSH_BUDGET_SECONDS ?? defaultBudgetSeconds,
  );
  const startedAt = Date.now();
  const before = new Set(docker(["ps", "-q"]));
  const stop = (text) => {
    console.error(text);
    process.kill(Number(hookPid), "SIGTERM");
  };
  const report = (atCeiling) =>
    watchdogReport({
      running: readRunning(directory),
      now: Math.floor(Date.now() / 1000),
      budget,
      load: loadavg()[1],
      cores: availableParallelism(),
      atCeiling,
    });
  setTimeout(() => {
    const result = report(false);
    console.error(result.text);
    if (result.fail) stop(result.text);
  }, budget * 1000);
  setTimeout(() => stop(report(true).text), budget * ceilingFactor * 1000);
  // ponytail: one idle check over every container the hook started; per-step CPU if it misfires.
  const samples = [];
  setInterval(() => {
    const ids = docker(["ps", "-q"]).filter((id) => !before.has(id));
    if (ids.length === 0) return samples.splice(0);
    const cpu = docker([
      "stats",
      "--no-stream",
      "--format",
      "{{.CPUPerc}}",
      ...ids,
    ]).reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
    samples.push(cpu);
    if (isHung(samples)) {
      stop(
        "pre-push hung: the containers it started used no CPU for " +
          hungSeconds +
          "s; still runs: " +
          runningTable(readRunning(directory), Math.floor(Date.now() / 1000)) +
          " (after " +
          Math.floor((Date.now() - startedAt) / 1000) +
          "s)",
      );
    }
  }, sampleSeconds * 1000);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
