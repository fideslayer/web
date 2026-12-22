"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { ApiError } from "../../../../src/api-client/apiClient";
import { systemApi } from "../../../../src/api-modules/systems";
import {
  AppHeader,
  type CopyState,
} from "../../../../src/app/AppHeader/AppHeader";
import { readEnforcementOffParams } from "../../../../src/app/systems/[systemId]/enforcement-off/enforcement-off-params";
import { useRepositoryId } from "../../../../src/app/systems/[systemId]/use-system-repository-id";
import { useRunVerdictText } from "../../../../src/app/systems/[systemId]/runs/[runId]/verdict/run-verdict-state";
import { NotApplicableVerdict } from "../../../../src/components/RunVerdict/NotApplicableVerdict";

export default function NotApplicableClient() {
  const t = useRunVerdictText();
  const params = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(params.systemId ?? "");
  const { repository, pr, sha } = readEnforcementOffParams(useSearchParams());
  const ready = Boolean(repository && pr && sha);
  const { repositoryId, resolving, failed } = useRepositoryId(systemId);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const query = useQuery({
    queryKey: ["not-applicable", systemId, repository, pr, sha, repositoryId],
    queryFn: () => systemApi.getNotApplicable(systemId, pr, sha, repositoryId),
    enabled: Boolean(systemId) && ready && !resolving && !failed,
  });
  // Only a 404 means no record. Any other error, or a failed list (it may hide the
  // record under the linked repository), shows the registry error.
  const notFound =
    query.error instanceof ApiError && query.error.status === 404;
  const missingKey =
    failed || (query.isError && !notFound)
      ? "ui.runVerdict.gateErrorBody"
      : "ui.notApplicable.missing";

  async function copyAgentPrompt() {
    const prompt = t("ui.notApplicable.promptText", {
      repository,
      pr,
      url: globalThis.location.href,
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
      <AppHeader copyState={copyState} onCopy={() => void copyAgentPrompt()} />
      <div className="run-verdict-rule-heavy" />
      {query.data && !failed ? (
        <NotApplicableVerdict
          pr={pr}
          pullRequestUrl={`https://github.com/${repository}/pull/${pr}`}
          reason={query.data.reason}
          repository={repository}
          sha={query.data.head_sha}
        />
      ) : (
        <p className="run-verdict-subtitle">
          {failed || query.isError || !ready ? t(missingKey) : ""}
        </p>
      )}
    </section>
  );
}
