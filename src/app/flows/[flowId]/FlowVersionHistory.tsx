import {
  Alert,
  Button,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { ImmutableVersionRecord } from "../../../apiTypes";
import { useTranslation } from "../../../i18n";
import { useFlowVersionsQuery } from "../../queries/flowsAndRuns";
import {
  formatFlowVersionTimestamp,
  sortFlowVersions,
} from "./flow-version-history";

type FlowVersionHistoryProps = {
  error: unknown;
  isLoading: boolean;
  onRetry: () => void;
  versions: ImmutableVersionRecord[];
};

export function FlowVersionHistory({
  error,
  isLoading,
  onRetry,
  versions,
}: FlowVersionHistoryProps) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="flow-version-history-title">
      <Stack gap="xs">
        <div>
          <Title id="flow-version-history-title" order={3}>
            {t("ui.flow.versionHistory")}
          </Title>
          <Text size="sm">{t("ui.flow.versionHistoryDescription")}</Text>
        </div>
        {isLoading ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text>{t("ui.flow.versionHistoryLoading")}</Text>
          </Group>
        ) : null}
        {error ? (
          <Alert
            color="red"
            role="alert"
            title={t("ui.flow.versionHistoryLoadFailed")}
          >
            <Stack align="flex-start" gap="xs">
              <Text>{t("ui.flow.versionHistoryLoadFailedDescription")}</Text>
              <Button onClick={onRetry} variant="light">
                {t("ui.flow.versionHistoryRetry")}
              </Button>
            </Stack>
          </Alert>
        ) : null}
        {!isLoading && !error && versions.length === 0 ? (
          <Text>{t("ui.flow.versionHistoryEmpty")}</Text>
        ) : null}
        {!isLoading && !error && versions.length > 0 ? (
          <ol>
            {sortFlowVersions(versions).map((version) => (
              <li key={version.id}>
                <Text fw={600}>
                  {t("ui.flow.versionNumber", {
                    version: String(version.version),
                  })}
                </Text>
                <Text size="sm">
                  <time dateTime={version.created_at}>
                    {t("ui.flow.versionCreatedAt", {
                      createdAt: formatFlowVersionTimestamp(version.created_at),
                    })}
                  </time>
                </Text>
              </li>
            ))}
          </ol>
        ) : null}
      </Stack>
    </section>
  );
}

export function FlowVersionHistorySection({ flowId }: { flowId: string }) {
  const flowVersionsQuery = useFlowVersionsQuery(flowId);

  return (
    <FlowVersionHistory
      error={flowVersionsQuery.error}
      isLoading={flowVersionsQuery.isPending}
      onRetry={() => void flowVersionsQuery.refetch()}
      versions={flowVersionsQuery.data ?? []}
    />
  );
}
