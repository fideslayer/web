import { Alert, Button, Loader, Stack, Text } from "@mantine/core";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { ActionBlock, type LayoutTakeoverOptions } from "spatial-plugin-grid";
import type { useTranslation } from "../../i18n";
import type { SystemRecord } from "../../systems";
export function systemsPickerRegions({
  systems,
  page,
  pages,
  searchActive,
  status,
  selectedId,
  onSelect,
  onPage,
  onClearSearch,
  onRetry,
  t,
}: {
  systems: readonly SystemRecord[];
  page: number;
  pages: number;
  searchActive: boolean;
  status: "loading" | "error" | "success";
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onPage: (page: number) => void;
  onClearSearch: () => void;
  onRetry: () => void;
  t: ReturnType<typeof useTranslation>["t"];
}): Array<LayoutTakeoverOptions["regions"][number]> {
  const regions: Array<LayoutTakeoverOptions["regions"][number]> = Array.from(
    { length: 8 },
    (_, index) => {
      const system = systems[page * 8 + index];
      return {
        id: `systems-picker-cell-${index}`,
        title: system?.name ?? t("app.dashboard.workspaceSystems"),
        rect: {
          row: Math.floor(index / 4) + 1,
          column: (index % 4) + 1,
          rows: 1,
          columns: 1,
        },
        render: () =>
          system && status === "success" ? (
            <ActionBlock
              label={system.name}
              selected={system.id === selectedId}
              icon={
                system.id === selectedId ? (
                  <Check size={16} aria-hidden="true" focusable={false} />
                ) : undefined
              }
              onActivate={() => onSelect(system.id)}
            />
          ) : null,
      };
    },
  );
  if (status !== "success" || systems.length === 0) {
    regions.splice(0, 8, {
      id: "systems-picker-status",
      title: t("app.dashboard.workspaceSystems"),
      rect: { row: 1, column: 1, rows: 2, columns: 4 },
      render: () => (
        <Stack p="md">
          {status === "loading" ? (
            <Text role="status">
              <Loader size="xs" /> {t("app.dashboard.workspaceSystems.loading")}
            </Text>
          ) : status === "error" ? (
            <Alert color="red" role="alert">
              {t("app.dashboard.workspaceSystems.error")}
              <Button onClick={onRetry}>
                {t("app.dashboard.workspaceSystems.retry")}
              </Button>
            </Alert>
          ) : searchActive ? (
            <Stack align="flex-start">
              <Text role="status">{t("app.dashboard.picker.noResults")}</Text>
              <Button onClick={onClearSearch} variant="light">
                {t("app.dashboard.picker.clearSearch")}
              </Button>
            </Stack>
          ) : (
            <Text role="status">
              {t("app.dashboard.workspaceSystems.empty")}
            </Text>
          )}
        </Stack>
      ),
    });
  }
  return [
    ...regions,
    {
      id: "systems-picker-previous",
      title: t("app.dashboard.picker.previous"),
      rect: { row: 3, column: 1, rows: 1, columns: 1 },
      render: () => (
        <ActionBlock
          label={t("app.dashboard.picker.previous")}
          icon={<ChevronLeft size={18} aria-hidden="true" focusable={false} />}
          disabled={page === 0 || status !== "success"}
          onActivate={() => onPage(page - 1)}
        />
      ),
    },
    {
      id: "systems-picker-next",
      title: t("app.dashboard.picker.next"),
      rect: { row: 3, column: 4, rows: 1, columns: 1 },
      render: () => (
        <ActionBlock
          label={t("app.dashboard.picker.next")}
          icon={<ChevronRight size={18} aria-hidden="true" focusable={false} />}
          disabled={page + 1 >= pages || status !== "success"}
          onActivate={() => onPage(page + 1)}
        />
      ),
    },
  ];
}
