import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { ReleaseReview } from "../../components/ReleaseReview";
import { useTranslation } from "../../i18n";
import { useFlowsQuery, useRunsQuery } from "../queries/flowsAndRuns";
import { useValidationsQuery } from "../queries/workspaceData";
import { releaseReviewResourceState } from "./release-review-resource-state";

export function ReleaseReviewPage() {
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const validationsQuery = useValidationsQuery();
  const queries = [flowsQuery, runsQuery, validationsQuery];
  const resourceState = releaseReviewResourceState(queries);

  if (resourceState === "loading") {
    return (
      <section className="release-review" aria-live="polite">
        <Group gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.releaseReview.loading")}</Text>
        </Group>
      </section>
    );
  }

  if (resourceState === "error") {
    return (
      <section className="release-review">
        <Alert
          color="red"
          role="alert"
          title={t("ui.releaseReview.loadFailed")}
        >
          <Stack align="flex-start" gap="xs">
            <Button
              loading={queries.some((query) => query.isFetching)}
              onClick={() => {
                void Promise.all(queries.map((query) => query.refetch()));
              }}
              variant="light"
            >
              {t("ui.workspaceReports.retry")}
            </Button>
          </Stack>
        </Alert>
      </section>
    );
  }

  return (
    <ReleaseReview
      flows={flowsQuery.data ?? []}
      validations={validationsQuery.data ?? []}
      runs={runsQuery.data ?? []}
    />
  );
}
