"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { useRunEvidenceQuery } from "../../../../../../src/app/queries/runDetails";
import {
  EnforcementOffMasthead,
  type CopyState,
} from "../../../../../../src/app/systems/[systemId]/enforcement-off/EnforcementOffMasthead";
import { formatDuration } from "../../../../../../src/app/systems/[systemId]/runs/[runId]/verdict/run-verdict-state";
import { RunVerdictReport } from "../../../../../../src/components/RunVerdictReport/RunVerdictReport";
import {
  fill,
  useRunVerdictCopy,
} from "../../../../../../src/components/RunVerdict/run-verdict-copy";

/** Run report page for one Run. Reads the same evidence as the verdict page. */
export default function RunReportPage() {
  const copy = useRunVerdictCopy();
  const params = useParams<Record<string, string>>() ?? {};
  const runId = decodeURIComponent(params.runId ?? "");
  const query = useRunEvidenceQuery(runId);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const evidence = query.data;

  async function copyAgentPrompt() {
    const prompt = fill(copy.runVerdict.promptText, {
      runId,
      runUrl: globalThis.location.href,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section className="run-verdict-component run-verdict-page">
      <EnforcementOffMasthead
        copyState={copyState}
        onCopy={() => void copyAgentPrompt()}
      />
      <div className="run-verdict-rule-heavy" />
      {evidence ? (
        <RunVerdictReport
          agentSummary={evidence.run.agent_summary ?? null}
          confidence={evidence.run.confidence ?? null}
          durationLabel={formatDuration(
            evidence.run.created_at,
            evidence.run.finished_at,
          )}
          agentScore={evidence.run.agent_result ?? null}
          runId={runId}
          steps={evidence.run_progress}
        />
      ) : (
        <p className="run-verdict-body">
          {query.isError ? copy.runVerdict.noRunBody : ""}
        </p>
      )}
    </section>
  );
}
