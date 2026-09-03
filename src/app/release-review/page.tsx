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
  const resourceState = releaseReviewResourceState([
    flowsQuery,
    runsQuery,
    validationsQuery,
  ]);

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
            <Text>{t("ui.releaseReview.loadFailedDescription")}</Text>
            <Button
              loading={
                flowsQuery.isFetching ||
                runsQuery.isFetching ||
                validationsQuery.isFetching
              }
              onClick={() => {
                void Promise.all([
                  flowsQuery.refetch(),
                  runsQuery.refetch(),
                  validationsQuery.refetch(),
                ]);
              }}
              variant="light"
            >
              {t("ui.releaseReview.retry")}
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
