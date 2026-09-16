import { Alert, Button, NativeSelect, Stack, Text } from "@mantine/core";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { selectSystem } from "../../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../../i18n";
import { useAppDispatch, useAppSelector } from "../hooks";
import { useSystemsQuery } from "../queries/workspaceData";
import { DynamicSystemCards } from "./DynamicSystemCards";

export function DynamicDashboardPage() {
  const { t } = useTranslation();
  const { selectedWorkspaceId } = useWorkspaceContext();
  const selectedSystemId = useAppSelector(
    (state) => state.systemNavigation.selectedSystemId,
  );
  const dispatch = useAppDispatch();
  const systemsQuery = useSystemsQuery();
  const systems = systemsQuery.data ?? [];
  const activeSystem = systems.find((system) => system.id === selectedSystemId);
  return (
    <section aria-labelledby="dynamic-dashboard-title">
      <Stack gap="md">
        <h2 id="dynamic-dashboard-title">{t("app.layout.dynamicDashboard")}</h2>
        <NativeSelect
          label={t("app.layout.selectSystem")}
          value={activeSystem?.id ?? ""}
          disabled={
            !selectedWorkspaceId ||
            systemsQuery.isPending ||
            systemsQuery.isError
          }
          data={[
            { value: "", label: t("app.layout.selectSystem") },
            ...systems.map((system) => ({
              value: system.id,
              label: system.name,
            })),
          ]}
          onChange={(event) => {
            const selectedId = event.currentTarget.value;
            const system = systems.find(({ id }) => id === selectedId);
            dispatch(selectSystem(system?.id ?? null));
          }}
        />
        {systemsQuery.isError ? (
          <Alert role="alert" title={t("ui.system.loadFailed")}>
            <Button
              variant="light"
              onClick={() => {
                void systemsQuery.refetch();
              }}
            >
              {t("ui.system.retry")}
            </Button>
          </Alert>
        ) : null}
        {selectedWorkspaceId && systemsQuery.isPending ? (
          <Text role="status">{t("ui.system.loading")}</Text>
        ) : null}
        {selectedWorkspaceId && activeSystem && !systemsQuery.isError ? (
          <DynamicSystemCards
            key={`${selectedWorkspaceId}:${activeSystem.id}`}
            systemId={activeSystem.id}
            workspaceId={selectedWorkspaceId}
          />
        ) : (
          <Text>{t("app.layout.dynamicDashboardEmpty")}</Text>
        )}
      </Stack>
    </section>
  );
}
