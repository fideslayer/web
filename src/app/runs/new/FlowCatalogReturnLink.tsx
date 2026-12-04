import { Button } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";

type FlowCatalogReturnLinkProperties = {
  href: string;
};

export function FlowCatalogReturnLink({
  href,
}: FlowCatalogReturnLinkProperties) {
  const { t } = useTranslation();

  return (
    <Button component={Link} href={href} variant="subtle" w="fit-content">
      {t("ui.flow.backToFlows")}
    </Button>
  );
}
