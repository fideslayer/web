import { Button, Group, Stack, Text } from "@mantine/core";
import { Download, Link2 } from "lucide-react";
import { useState } from "react";
import type { Flow, Run } from "../../../../../api";
import { useTranslation } from "../../../../../i18n";
import { pluralKey, runHistoryResultsForms } from "../../../../../i18n/plurals";
import { downloadRunHistoryCsv } from "./runHistoryExport";
import { copyRunHistoryUrl } from "./runHistoryShare";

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
  const { locale, t } = useTranslation();
  const [copyStatus, setCopyStatus] = useState<
    "copied" | "unavailable" | undefined
  >();

  return (
    <Stack gap="xs">
      <Group justify="space-between">
        <Text aria-live="polite" className="muted" size="sm">
          {t(pluralKey(locale, runs.length, runHistoryResultsForms), {
            count: String(runs.length),
            page: String(page),
            pageCount: String(pageCount),
          })}
        </Text>
        <Group gap="xs">
          <Button
            leftSection={<Link2 aria-hidden="true" size={16} />}
            onClick={() => {
              void copyRunHistoryUrl(globalThis.location.href).then(
                setCopyStatus,
              );
            }}
            variant="default"
          >
            {t("ui.system.runHistoryCopyLink")}
          </Button>
          <Button
            disabled={runs.length === 0}
            leftSection={<Download aria-hidden="true" size={16} />}
            onClick={() => downloadRunHistoryCsv(runs, flows)}
            variant="filled"
          >
            {t("ui.system.runHistoryExport")}
          </Button>
        </Group>
      </Group>
      {copyStatus ? (
        <Text
          aria-live="polite"
          c={copyStatus === "copied" ? "teal" : "red"}
          size="sm"
        >
          {t(
            copyStatus === "copied"
              ? "ui.system.runHistoryLinkCopied"
              : "ui.system.runHistoryLinkCopyUnavailable",
          )}
        </Text>
      ) : null}
    </Stack>
  );
}
