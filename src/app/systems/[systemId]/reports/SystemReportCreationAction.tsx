import { Button } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../../i18n";
import { systemReportCreationPathForSystem } from "../../../system-report-navigation";

type SystemReportCreationActionProps = {
  systemId: string;
  workspaceId: string | null;
};

export function SystemReportCreationAction({
  systemId,
  workspaceId,
}: SystemReportCreationActionProps) {
  const { t } = useTranslation();
  return (
    <Button
      component={Link}
      href={systemReportCreationPathForSystem(workspaceId, systemId)}
    >
      {t("ui.workspaceReports.create")}
    </Button>
  );
}
