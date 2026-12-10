import type { RunUsage } from "../../apiTypes";
import { fill, useRunVerdictCopy } from "../RunVerdict/run-verdict-copy";
import type { RunReportStep } from "../RunVerdictReport/RunVerdictReport";
import "../RunVerdict/RunVerdict.css";
import "../RunVerdictReport/RunVerdictReport.css";

export type RunVerdictRunningProperties = {
  runId: string;
  executionTarget: "local_agent" | "remote" | null;
  environmentKey: string | null;
  startedAt: string | null;
  elapsedLabel: string | null;
  latestStep: { label: string; detail: string } | null;
  result: string | null;
  traceStatus: string | null;
  consoleErrors: number;
  steps: RunReportStep[];
  logLines: string[];
  usage?: RunUsage | null;
};

/** Shows the usage row only when the agent reported a counter. */
function usageLabel(usage: RunUsage | null): string | null {
  if (!usage || (usage.tool_calls == null && usage.tokens == null)) return null;
  const tokens = usage.tokens == null ? "-" : compactTokens(usage.tokens);
  return `${usage.tool_calls ?? "-"} · ${tokens}`;
}

/** 48200 reads as "48.2k"; counts under 1000 stay exact. */
function compactTokens(value: number): string {
  return value < 1000
    ? String(value)
    : `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
}

/** Deep running view: live run facts, progress steps and the newest log lines. */
export function RunVerdictRunning({
  runId,
  executionTarget,
  environmentKey,
  startedAt,
  elapsedLabel,
  latestStep,
  result,
  traceStatus,
  consoleErrors,
  steps,
  logLines,
  usage = null,
}: RunVerdictRunningProperties) {
  const copy = useRunVerdictCopy();
  const startedTime = startedAt
    ? new Date(startedAt).toLocaleTimeString()
    : null;
  const facts: [string, string | null][] = [
    [
      copy.runRunning.target,
      executionTarget === "remote"
        ? copy.runRunning.remote
        : executionTarget
          ? copy.runRunning.localAgent
          : null,
    ],
    [copy.runRunning.environment, environmentKey],
    [copy.runRunning.trigger, copy.runRunning.manual],
    [copy.runRunning.startedAt, startedTime],
    [
      copy.facts.latestStep,
      latestStep ? latestStep.label + " · " + latestStep.detail : null,
    ],
    [copy.facts.result, result ?? copy.facts.resultPending],
    [copy.facts.trace, traceStatus],
    [
      copy.facts.consoleLog,
      fill(copy.facts.consoleErrors, { count: consoleErrors }),
    ],
    [copy.facts.toolCallsTokens, usageLabel(usage)],
  ];

  return (
    <section
      className="run-verdict-component"
      aria-labelledby="run-running-title"
    >
      <h1
        className="run-verdict-running-title run-verdict-word-running"
        id="run-running-title"
      >
        <span className="run-verdict-live-dot" aria-hidden="true" />
        {copy.runRunning.title}
      </h1>
      <p className="run-verdict-subtitle">
        {fill(copy.runRunning.subtitle, { runId, elapsed: elapsedLabel ?? "" })}
      </p>
      <div className="run-verdict-report-grid">
        <dl className="run-verdict-facts">
          {facts.map(([label, value]) =>
            value ? (
              <div key={label}>
                <dt className="run-verdict-label run-verdict-muted">{label}</dt>
                <dd className="run-verdict-body">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
        <ol className="run-verdict-steps" aria-label={copy.runRunning.steps}>
          {steps.map((step) => (
            <li
              className={`run-verdict-step-row run-verdict-step-${step.state}`}
              key={step.label}
            >
              <span className="run-verdict-label">{step.label}</span>
              <span className="run-verdict-body">{step.detail}</span>
              {step.durationLabel && <span>{step.durationLabel}</span>}
            </li>
          ))}
        </ol>
      </div>
      {logLines.length > 0 && (
        <pre className="run-verdict-log" aria-label={copy.runRunning.liveLog}>
          {logLines.join("\n")}
        </pre>
      )}
    </section>
  );
}
