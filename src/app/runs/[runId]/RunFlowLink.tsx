import { Anchor } from "@mantine/core";
import { Link } from "react-router-dom";
import type { Flow } from "../../../api";
import { useTranslation } from "../../../i18n";
import { systemFlowPath } from "../../systems/[systemId]/runs/runNavigation";

type RunFlowLinkProperties = {
  flow: Flow | null;
  workspaceName: string | undefined;
};

export function RunFlowLink({ flow, workspaceName }: RunFlowLinkProperties) {
  const { t } = useTranslation();

  if (!flow) return null;

  return (
    <Anchor
      component={Link}
      to={systemFlowPath(workspaceName, flow.id)}
      w="fit-content"
    >
      {t("ui.runs.viewFlow", { name: flow.name })}
    </Anchor>
  );
}
