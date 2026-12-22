import { Button, Modal, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import type { importedSystems } from "../importResult";

export function PlanImportApplied({
  onResolved,
  opened,
  systems,
}: {
  onResolved: () => void;
  opened: boolean;
  systems: NonNullable<ReturnType<typeof importedSystems>>;
}) {
  const { t } = useTranslation();
  return (
    <Modal
      opened={opened}
      title={t("ui.workspaceImport.title")}
      onClose={onResolved}
    >
      <Stack>
        <Text role="status">{t("ui.workspaceImport.applied")}</Text>
        {systems.map((system) => (
          <Link
            href={`/systems/${encodeURIComponent(system.id)}`}
            key={system.id}
          >
            {system.name}
          </Link>
        ))}
        <Button onClick={onResolved}>{t("wf.settings.close")}</Button>
      </Stack>
    </Modal>
  );
}
