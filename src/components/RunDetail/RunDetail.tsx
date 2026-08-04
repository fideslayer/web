import { useCallback, useEffect, useState } from "react";
import { api } from "../../api";
import type { Evidence, Flow } from "../../api";
import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import { runStatusLabel } from "../../runStatus";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { StopRunButton } from "../RunDetailActions";
import { isLangSmithTraceUrl, playwrightViewerHref, RunArtifacts } from "../RunDetailArtifacts";
import { RunRuntimeFailure } from "../RunRuntimeFailure";
import {
  AgentReport,
  AgentVerdict,
  AdapterStatusSection,
  ContainerSnapshot,
  EvidenceCaptureSummary,
  LangSmithSection,
  RunComparisonSection,
  ParallelAgentSection,
  LogsSection,
  RunTimeline,
  RunLinks,
  TraceStatusSection,
} from "../RunDetailSections";
import { ReportSurface, type ReviewDecision } from "../ReportSurface";
import { useRunRetry } from "./useRunRetry";
import { RunProgressCard } from "./RunProgressCard";

export function RunDetail({ flow, runId, onChanged }: { flow: Flow | null; runId: string; onChanged: () => void }) {
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [devMode] = useState(() => readDevModePreference());
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { retryError, retrying, retryRun } = useRunRetry(onChanged);

  const load = useCallback(async () => {
    try {
      setEvidence(await api.getEvidence(runId));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, [runId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [load]);

  if (error) return <div className="error">{error}</div>;
  if (!evidence) return <div className="empty">Loading…</div>;

  const { run, logs, manager } = evidence;
  const snapshot = manager.current ?? manager.last_result?.container ?? null;
  const finalReason = manager.last_result?.final_reason ?? null;
  const runtimeFailure = manager.last_result?.failure ?? null;
  const playwrightTrace = evidence.artifacts.find((artifact) => artifact.kind === "playwright-trace");
  const playwrightTraceViewerHref = playwrightTrace?.url ? playwrightViewerHref(playwrightTrace.url) : null;
  const langsmithTraceHref = evidence.langsmith?.url && isLangSmithTraceUrl(evidence.langsmith.url) ? evidence.langsmith.url : null;
  const langsmithTracePending = Boolean(evidence.langsmith?.url && !langsmithTraceHref);
  const isKubernetesRuntime = evidence.adapter_status.job_status !== "not_applicable";

  const decide = async (decision: ReviewDecision) => {
    try {
      await api.review(run.id, decision, note);
      await load();
      onChanged();
    } catch (e) {
      setError(String(e));
    }
  };

  const setArchived = async (archive: boolean) => {
    try {
      await (archive ? api.archiveRun(run.id) : api.unarchiveRun(run.id));
      await load();
      onChanged();
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div className="detail">
      <header>
        <span className={`status big ${run.status}`}>{runStatusLabel[run.status]}</span>
        {run.confidence != null && (
          <span className="confidence">
            <HelpLabel help="Confidence is the agent's numeric belief in the run result. It helps reviewers decide whether the Report is strong enough or whether more evidence/human review is needed.">confidence</HelpLabel>{" "}
            <strong>{run.confidence.toFixed(2)}</strong>
          </span>
        )}
        {typeof run.agent_result === "number" && (
          <span className="decision agent-score">
            <HelpLabel help="Agent score is the machine-generated outcome for this single run. It feeds the Report but does not replace the human validation decision.">agent</HelpLabel>
            : {run.agent_result.toFixed(2)}
          </span>
        )}
        {run.blocked_bucket && <span className="bucket">{run.blocked_bucket.replaceAll("_", " ")}</span>}
        {finalReason && <span className="bucket">{finalReason}</span>}
        <StopRunButton run={run} onChanged={onChanged} />
        <button className="secondary" onClick={() => setArchived(!run.archived_at)}>
          {run.archived_at ? "Restore run" : "Archive run"}
        </button>
        <HelpTooltip label="Archive run">Archiving hides old run records from normal review lists without deleting their Report, Evidence Bundle, or audit trail.</HelpTooltip>
      </header>
      {run.archived_at && <p className="archived-note">Archived at {run.archived_at}</p>}
      {run.status === "initializing" && (
        <p className="fideslayer-hint">Preparing the agent container. The run will begin when the runtime is ready.</p>
      )}
      <RunProgressCard evidence={evidence} />
      <ReportSurface
        evidence={evidence}
        error={error}
        flow={flow}
        note={note}
        retryError={retryError}
        retrying={retrying}
        setNote={setNote}
        onDecide={decide}
        onRetry={run.status === "running" || run.status === "initializing" ? null : () => { void retryRun(run); }}
      />
      <RunRuntimeFailure failure={runtimeFailure} />
      <RunLinks langsmithTraceHref={langsmithTraceHref} langsmithTracePending={langsmithTracePending} playwrightTraceViewerHref={playwrightTraceViewerHref} />
      <AgentVerdict run={run} />
      <AgentReport answers={run.report_answers} report={run.report} />
      <AdapterStatusSection status={evidence.adapter_status} />
      <ParallelAgentSection evidence={evidence} />
      <RunComparisonSection comparison={evidence.comparison} />
      <ContainerSnapshot snapshot={snapshot} />
      <TraceStatusSection trace={evidence.trace} />
      <RunTimeline timeline={evidence.run_timeline} />
      <EvidenceCaptureSummary summary={evidence.artifact_summary} />

      <RunArtifacts artifactStatus={evidence.artifact_status} artifacts={evidence.artifacts} manifest={evidence.artifact_manifest} missingPlaywrightTraceReason={runtimeFailure?.browser_trace_reason} />
      <LangSmithSection langsmith={evidence.langsmith} langsmithTraceHref={langsmithTraceHref} />
      <LogsSection devMode={devMode} isKubernetesRuntime={isKubernetesRuntime} logs={logs} />
    </div>
  );
}

function readDevModePreference() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(LOCAL_STORAGE_KEYS.runDetailDevMode) === "true";
}
