"use client";

import { useQuery } from "@tanstack/react-query";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { ApiError } from "../../../../src/api-client/apiClient";
import { systemApi } from "../../../../src/api-modules/systems";
import {
  AppHeader,
  type CopyState,
} from "../../../../src/app/AppHeader/AppHeader";
import { readEnforcementOffParams } from "../../../../src/app/systems/[systemId]/enforcement-off/enforcement-off-params";
import { useRunVerdictText } from "../../../../src/app/systems/[systemId]/runs/[runId]/verdict/run-verdict-state";
import { useSystemRepositoryId } from "../../../../src/app/systems/[systemId]/repository-id/use-system-repository-id";
import { NotApplicableVerdict } from "../../../../src/components/RunVerdict/NotApplicableVerdict";

export default function NotApplicableClient() {
  const t = useRunVerdictText();
  const params = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(params.systemId ?? "");
  const { repository, pr, sha } = readEnforcementOffParams(useSearchParams());
  const ready = Boolean(repository && pr && sha);
  const { repositoryId, isResolving } = useSystemRepositoryId(systemId);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const query = useQuery({
    queryKey: ["not-applicable", systemId, repository, pr, sha, repositoryId],
    queryFn: () => systemApi.getNotApplicable(systemId, pr, sha, repositoryId),
    enabled: Boolean(systemId) && ready && !isResolving,
  });
  if (!ready) notFound();
  const message = query.isError
    ? query.error instanceof ApiError && query.error.status === 404
      ? t("ui.notApplicable.missing")
      : t("ui.runVerdict.gateErrorBody")
    : "";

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
      {query.data ? (
        <NotApplicableVerdict
          pr={pr}
          pullRequestUrl={`https://github.com/${repository}/pull/${pr}`}
          reason={query.data.reason}
          repository={repository}
          sha={query.data.head_sha}
        />
      ) : (
        <p className="run-verdict-subtitle">{message}</p>
      )}
    </section>
  );
}
