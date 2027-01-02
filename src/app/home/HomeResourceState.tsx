import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { HOME_ACCESS_COPY } from "./home-access-copy";
import {
  homeResourceFailure,
  homeResourceState,
  type HomeResourceFailure,
} from "./home-resource-state";

export type HomeQueryState = {
  error?: unknown;
  isError: boolean;
  isFetching: boolean;
  isPending: boolean;
  refetch: () => Promise<unknown>;
};

type HomeResourceStateProps = {
  failure?: HomeResourceFailure;
  isError: boolean;
  isFetching: boolean;
  isPending: boolean;
  onRetry: () => void;
  onSignIn?: () => void;
};

export function HomeResourceState({
  failure = "load",
  isError,
  isFetching,
  isPending,
  onRetry,
  onSignIn,
}: HomeResourceStateProps) {
  const { locale, t } = useTranslation();
  const state = homeResourceState({ isError, isPending });

  if (state === "ready") return null;
  if (state === "loading") {
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.home.loading")}</Text>
      </Group>
    );
  }

  if (failure === "access") {
    return (
      <Alert color="red" role="alert" title={HOME_ACCESS_COPY[locale].title}>
        <Stack align="flex-start" gap="xs">
          <Text>{HOME_ACCESS_COPY[locale].description}</Text>
          <Button onClick={onSignIn} variant="light">
            {HOME_ACCESS_COPY[locale].action}
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <Alert color="red" role="alert" title={t("ui.home.loadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.home.loadFailedDescription")}</Text>
        <Button loading={isFetching} onClick={onRetry} variant="light">
          {t("ui.home.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}

export function homeDashboardResourceState(queries: HomeQueryState[]) {
  return homeResourceState({
    isError: queries.some((query) => query.isError),
    isPending: queries.some((query) => query.isPending),
  });
}

type HomeDashboardResourceStateProps = {
  queries: HomeQueryState[];
  // Only a settled, empty systems list shows the new-workspace intro.
  showSystemsIntro: boolean;
  onSignIn: () => void;
};

export function HomeDashboardResourceState({
  queries,
  showSystemsIntro,
  onSignIn,
}: HomeDashboardResourceStateProps) {
  const { t } = useTranslation();
  const state = homeDashboardResourceState(queries);

  if (state === "ready") return null;

  return (
    <section
      className="system-home"
      aria-labelledby={showSystemsIntro ? "home-resource-title" : undefined}
    >
      {showSystemsIntro ? (
        <div className="page-header">
          <p className="eyebrow">{t("ui.systemsOverview.eyebrow")}</p>
          <h2 id="home-resource-title">{t("ui.systemsOverview.title")}</h2>
          <p className="muted">{t("ui.systemsOverview.description")}</p>
        </div>
      ) : null}
      <HomeResourceState
        failure={homeResourceFailure(
          queries.filter((query) => query.isError).map((query) => query.error),
        )}
        isError={state === "error"}
        isFetching={queries.some((query) => query.isFetching)}
        isPending={state === "loading"}
        onRetry={() => {
          void Promise.all(queries.map((query) => query.refetch()));
        }}
        onSignIn={onSignIn}
      />
    </section>
  );
}
