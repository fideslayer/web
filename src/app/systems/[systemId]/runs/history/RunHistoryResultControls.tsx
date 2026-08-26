import { Button, Group, Text } from "@mantine/core";
import { Download } from "lucide-react";
import type { Flow, Run } from "../../../../../api";
import { useTranslation } from "../../../../../i18n";
import { downloadRunHistoryCsv } from "./runHistoryExport";

type RunHistoryResultControlsProps = {
  flows: Flow[];
  page: number;
  pageCount: number;
  runs: Run[];
};

export function RunHistoryResultControls({
  flows,
  page,
  pageCount,
  runs,
}: RunHistoryResultControlsProps) {
  const { t } = useTranslation();

  return (
    <Group justify="space-between">
      <Text aria-live="polite" className="muted" size="sm">
        {t("ui.system.runHistoryResults", {
          count: String(runs.length),
          page: String(page),
          pageCount: String(pageCount),
        })}
      </Text>
      <Button
        disabled={runs.length === 0}
        leftSection={<Download aria-hidden="true" size={16} />}
        onClick={() => downloadRunHistoryCsv(runs, flows)}
        variant="filled"
      >
        {t("ui.system.runHistoryExport")}
      </Button>
    </Group>
  );
}
