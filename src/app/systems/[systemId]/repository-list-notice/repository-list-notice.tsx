import { Alert, Text } from "@mantine/core";
import { useState } from "react";
import { useRunVerdictText } from "../runs/[runId]/verdict/run-verdict-state";
import {
  reportFailure,
  type RegistryFailure,
} from "../repository-id/registry-failure";
import { useRepositoryId } from "../repository-id/use-system-repository-id";

type FailureTextKey =
  | "ui.runVerdict.repositoryListFailed"
  | "ui.runVerdict.repositoryNotLinked"
  | "ui.runVerdict.startFailed"
  | "ui.runVerdict.runLoadFailed";

/** One failure message: what happened, the cause, the next step and the trace code. */
export function FailureNotice({
  textKey,
  failure,
  repository = "",
}: {
  textKey: FailureTextKey;
  failure: RegistryFailure;
  repository?: string;
}) {
  const t = useRunVerdictText();
  const cause = t(`ui.runVerdict.cause.${failure.kind}`, {
    reason: failure.message,
  });
  return (
    <Alert color="yellow" m="md" role="alert">
      <Text>{t(textKey, { cause, repository })}</Text>
      {failure.traceCode ? (
        <Text size="sm">
          {t("ui.runVerdict.traceCode", { code: failure.traceCode })}
        </Text>
      ) : null}
    </Alert>
  );
}

/** Notice for a failed repository list or an unlinked repository. */
export function RepositoryListNotice({ systemId }: { systemId: string }) {
  const { repository, failure, unlinked } = useRepositoryId(systemId);
  if (failure)
    return (
      <FailureNotice
        textKey="ui.runVerdict.repositoryListFailed"
        failure={failure}
      />
    );
  if (!unlinked) return null;
  return (
    <FailureNotice
      textKey="ui.runVerdict.repositoryNotLinked"
      failure={unlinked}
      repository={repository}
    />
  );
}

/** Notice for a Run that did not load. It reports the failure once per mount. */
export function RunLoadNotice({ error }: { error: unknown }) {
  const [failure] = useState(() => reportFailure("runEvidence", error));
  return (
    <FailureNotice textKey="ui.runVerdict.runLoadFailed" failure={failure} />
  );
}
