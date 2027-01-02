import type { ReactNode } from "react";
import { Group, Loader, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { HomeLoadError } from "./HomeLoadError";
import { homeResourceState, type HomeQueryState } from "./home-resource-state";

type HomeResourceStateProps = {
  isError: boolean;
  isFetching: boolean;
  isPending: boolean;
  onRetry: () => void;
  error?: unknown;
  // Shell (systems) failures keep the whole-overview copy; a section passes its own.
  section?: "overview" | "section";
};

export function HomeResourceState({
  error,
  isError,
  isFetching,
  isPending,
  onRetry,
  section = "overview",
}: HomeResourceStateProps) {
  const { t } = useTranslation();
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

  return (
    <HomeLoadError
      error={error}
      isFetching={isFetching}
      onRetry={onRetry}
      section={section}
    />
  );
}

// Pending sections show the loading line; failed sections show their own alert.
// Loaded sections render nothing here.
export function HomeSectionStatus({
  sections,
}: {
  sections: Array<[string, HomeQueryState]>;
}) {
  const pending = sections.some(([, query]) => query.isPending);
  return (
    <>
      {pending ? (
        <HomeResourceState
          isError={false}
          isFetching={false}
          isPending
          onRetry={() => undefined}
        />
      ) : null}
      {sections
        .filter(([, query]) => query.isError)
        .map(([name, query]) => (
          <HomeLoadError
            error={query.error}
            isFetching={query.isFetching}
            key={name}
            onRetry={() => void query.refetch()}
            section="section"
          />
        ))}
    </>
  );
}

// Renders children only once every section has loaded; otherwise shows the section state.
export function HomeSectionGate({
  children,
  sections,
}: {
  children: ReactNode;
  sections: Array<[string, HomeQueryState]>;
}) {
  if (sections.every(([, query]) => query.isSuccess)) return <>{children}</>;
  return <HomeSectionStatus sections={sections} />;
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
};

// Renders only the shell: the systems query. Sections report their own failures.
export function HomeDashboardResourceState({
  queries,
  showSystemsIntro,
}: HomeDashboardResourceStateProps) {
  const { t } = useTranslation();
  const state = homeDashboardResourceState(queries);

  if (state === "ready") return null;

  const shellError = queries.find((query) => query.isError);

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
        error={shellError?.error}
        isError={state === "error"}
        isFetching={queries.some((query) => query.isFetching)}
        isPending={state === "loading"}
        onRetry={() => {
          void Promise.all(queries.map((query) => query.refetch()));
        }}
      />
    </section>
  );
}
