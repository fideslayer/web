import { useState } from "react";
import type { Flow } from "../../api";
import { isRegistryArtifact } from "../../artifact-access/artifact-access";
import {
  useReviewRunMutation,
  useRunEvidenceQuery,
} from "../../app/queries/runDetails";
import { LOCAL_STORAGE_KEYS } from "../../local-storage/localStorageKeys";
import { runStatusLabel } from "../../run-types/runStatus";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import { DeleteRunButton, ExecutionActions, StopRunButton } from "../RunDetailActions";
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
import { ActorName } from "../ActorName/ActorName";
import { ArchiveRunButton } from "./ArchiveRunButton";
import { useRunRetry } from "./useRunRetry";
import { RunProgressCard } from "./RunProgressCard";
import { useTranslation } from "../../i18n";

export function RunDetail({
  flow,
  runId,
  onChanged,
  onDeleted,
}: {
  flow: Flow | null;
  runId: string;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const { t } = useTranslation();
  const evidenceQuery = useRunEvidenceQuery(runId);
  const reviewRun = useReviewRunMutation();
  const [devMode] = useState(() => readDevModePreference());
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { retryError, retrying, retryRun } = useRunRetry(onChanged);
  if (error) return <div className="error">{error}</div>;
  if (evidenceQuery.error)
    return <div className="error">{String(evidenceQuery.error)}</div>;
  if (!evidenceQuery.data)
    return <div className="empty">{t("ui.report.runReport")}</div>;
  const evidence = evidenceQuery.data;

  const { run, logs, manager } = evidence;
  const snapshot = manager.current ?? manager.last_result?.container ?? null;
  const finalReason = manager.last_result?.final_reason ?? null;
  const runtimeFailure = manager.last_result?.failure ?? null;
  const playwrightTrace = evidence.artifacts.find((artifact) => artifact.kind === "playwright-trace");
  // The external viewer cannot send the registry token: no viewer link for recorded traces.
  const playwrightTraceViewerHref = playwrightTrace?.url && !isRegistryArtifact(playwrightTrace.url) ? playwrightViewerHref(playwrightTrace.url) : null;
  const langsmithTraceHref = evidence.langsmith?.url && isLangSmithTraceUrl(evidence.langsmith.url) ? evidence.langsmith.url : null;
  const langsmithTracePending = Boolean(evidence.langsmith?.url && !langsmithTraceHref);
  const isKubernetesRuntime = evidence.adapter_status.job_status !== "not_applicable";

  const decide = async (decision: ReviewDecision) => {
    try {
      await reviewRun.mutateAsync({ decision, note, runId: run.id });
      await onChanged();
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div className="detail">
      <header>
        <span className={`status big ${run.status}`}>{runStatusLabel[run.status]}</span>
        <ActorName name={evidence.started_display_name} via={evidence.started_via} />
        {run.confidence != null && (
          <span className="confidence">
            <HelpLabel help={t("ui.report.confidence")}>{t("ui.report.confidence")}</HelpLabel>{" "}
            <strong>{run.confidence.toFixed(2)}</strong>
          </span>
        )}
        {typeof run.agent_result === "number" && (
          <span className="decision agent-score">
            <HelpLabel help={t("ui.runs.agentLabel")}>{t("ui.runs.agentLabel")}</HelpLabel>
            : {run.agent_result.toFixed(2)}
          </span>
        )}
        {run.blocked_bucket && <span className="bucket">{run.blocked_bucket.replaceAll("_", " ")}</span>}
        {finalReason && <span className="bucket">{finalReason}</span>}
        <ExecutionActions run={run} onChanged={onChanged} onError={setError} />
        <StopRunButton run={run} onChanged={onChanged} />
        <DeleteRunButton run={run} onDeleted={onDeleted} />
        <ArchiveRunButton
          archived={Boolean(run.archived_at)}
          onChanged={onChanged}
          onError={(error) => setError(String(error))}
          runId={run.id}
        />
        <HelpTooltip label={t("ui.report.manualActions")}>{t("ui.report.manualActions")}</HelpTooltip>
      </header>
      {run.archived_at && <p className="archived-note">{t("ui.report.runTiming")} {run.archived_at}</p>}
      {run.status === "initializing" && (
        <p className="fideslayer-hint">{t("ui.report.runContext")}</p>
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
