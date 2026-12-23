"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { systemApi } from "../../../../src/api-modules/systems";
import {
  AppHeader,
  type CopyState,
} from "../../../../src/app/AppHeader/AppHeader";
import { readEnforcementOffParams } from "../../../../src/app/systems/[systemId]/enforcement-off/enforcement-off-params";
import { RepositoryListNotice } from "../../../../src/app/systems/[systemId]/repository-list-notice/repository-list-notice";
import { useRepositoryId } from "../../../../src/app/systems/[systemId]/repository-id/use-system-repository-id";
import { useRunVerdictText } from "../../../../src/app/systems/[systemId]/runs/[runId]/verdict/run-verdict-state";
import { NotApplicableVerdict } from "../../../../src/components/RunVerdict/NotApplicableVerdict";

export default function NotApplicableClient() {
  const t = useRunVerdictText();
  const params = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(params.systemId ?? "");
  const { repository, pr, sha } = readEnforcementOffParams(useSearchParams());
  const ready = Boolean(repository && pr && sha);
  const { repositoryId, resolving } = useRepositoryId(systemId);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const query = useQuery({
    queryKey: ["not-applicable", systemId, repository, pr, sha, repositoryId],
    queryFn: () => systemApi.getNotApplicable(systemId, pr, sha, repositoryId),
    enabled: Boolean(systemId) && ready && !resolving,
  });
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
      <RepositoryListNotice systemId={systemId} />
      {query.data ? (
        <NotApplicableVerdict
          pr={pr}
          pullRequestUrl={`https://github.com/${repository}/pull/${pr}`}
          reason={query.data.reason}
          repository={repository}
          sha={query.data.head_sha}
        />
      ) : (
        <p className="run-verdict-subtitle">
          {query.isError || !ready ? t("ui.notApplicable.missing") : ""}
        </p>
      )}
    </section>
  );
}
