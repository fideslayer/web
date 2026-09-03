import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import type { UseQueryResult } from "@tanstack/react-query";
import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { runDetailResourceState } from "./run-detail-resource-state";

type RunDetailQueryState = Pick<
  UseQueryResult<Evidence>,
  "data" | "isError" | "isFetching" | "isPending" | "refetch"
>;

type RunDetailResourceStateProperties = {
  query: RunDetailQueryState;
};

export function RunDetailResourceState({
  query,
}: RunDetailResourceStateProperties) {
  const { t } = useTranslation();
  const state = runDetailResourceState({
    hasEvidence: Boolean(query.data),
    isError: query.isError,
    isPending: query.isPending,
  });

  if (state === "ready") return null;
  if (state === "loading") return <LoadingState />;
  if (state === "missing") return <MissingState />;

  return (
    <ErrorState
      isFetching={query.isFetching}
      onRetry={() => void query.refetch()}
    />
  );

  function LoadingState() {
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.runs.detailLoading")}</Text>
      </Group>
    );
  }

  function MissingState() {
    return (
      <Alert color="red" role="alert" title={t("ui.runs.detailNotFound")}>
        <Text>{t("ui.runs.detailNotFoundDescription")}</Text>
      </Alert>
    );
  }

  function ErrorState({
    isFetching: retrying,
    onRetry: retry,
  }: {
    isFetching: boolean;
    onRetry: () => void;
  }) {
    return (
      <Alert color="red" role="alert" title={t("ui.runs.detailLoadFailed")}>
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.runs.detailLoadFailedDescription")}</Text>
          <Button loading={retrying} onClick={retry} variant="light">
            {t("ui.runs.detailRetry")}
          </Button>
        </Stack>
      </Alert>
    );
  }
}
