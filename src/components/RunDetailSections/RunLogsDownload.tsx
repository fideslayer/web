import { Button, Stack, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "../../i18n";
import { downloadRunLogs } from "./runLogDownload";

export function RunLogsDownload({
  logs,
  matchingLogs,
  query,
}: {
  logs: string[];
  matchingLogs: string[];
  query: string;
}) {
  const { t } = useTranslation();
  const [feedback, setFeedback] = useState<"initiated" | "failed" | null>(null);

  useEffect(() => {
    setFeedback(null);
  }, [logs, query]);

  function startDownload() {
    try {
      downloadRunLogs(matchingLogs);
      setFeedback("initiated");
    } catch {
      setFeedback("failed");
    }
  }

  return (
    <Stack gap="xs" align="flex-start">
      <Button disabled={matchingLogs.length === 0} onClick={startDownload}>
        {t("ui.runLogs.download")}
      </Button>
      {feedback === "initiated" ? (
        <Text role="status" aria-live="polite">
          {t("ui.runLogs.downloadInitiated")}
        </Text>
      ) : null}
      {feedback === "failed" ? (
        <Text c="red" role="alert">
          {t("ui.runLogs.downloadFailed")}
        </Text>
      ) : null}
    </Stack>
  );
}
