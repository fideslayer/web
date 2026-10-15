import { Button, Text } from "@mantine/core";
import { Clipboard } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "../../i18n";
import { copyVisibleRunLogs } from "./copy-visible-run-logs";

type CopyStatus = "copying" | "copied" | "unavailable" | undefined;

export function VisibleRunLogsCopyButton({ logs }: { logs: string[] }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<CopyStatus>();
  const isCopying = status === "copying";
  const unavailable = status === "unavailable";

  async function copyLogs() {
    setStatus("copying");
    setStatus(await copyVisibleRunLogs(logs));
  }

  return (
    <div>
      <Button
        disabled={logs.length === 0 || isCopying}
        leftSection={<Clipboard aria-hidden="true" size={16} />}
        loading={isCopying}
        onClick={() => void copyLogs()}
        variant="default"
      >
        {t(
          isCopying
            ? "ui.runLogs.copying"
            : unavailable
              ? "ui.runLogs.retryCopy"
              : "ui.runLogs.copy",
        )}
      </Button>
      {status ? (
        <Text aria-live="polite" role="status" size="sm">
          {t(`ui.runLogs.${status}`)}
        </Text>
      ) : null}
    </div>
  );
}
