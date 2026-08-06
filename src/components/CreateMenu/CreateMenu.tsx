import { Button, Menu } from "@mantine/core";
import { Box, FileText, GitBranch, Play, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";

type CreateMenuIconName = "system" | "flow" | "report" | "run";

export interface CreateMenuProperties {
  defaultOpened?: boolean;
  newFlowPath: string;
  onCreateSystem: () => void;
}

function CreateMenuIcon({ name }: { name: CreateMenuIconName }) {
  let Icon = Play;
  if (name === "system") Icon = Box;
  if (name === "flow") Icon = GitBranch;
  if (name === "report") Icon = FileText;

  return <Icon aria-hidden="true" size={16} />;
}

export function CreateMenu({ defaultOpened = false, newFlowPath, onCreateSystem }: CreateMenuProperties) {
  const { t } = useTranslation();

  return (
    <Menu defaultOpened={defaultOpened} position="bottom-end" shadow="md" width={190}>
      <Menu.Target>
        <Button leftSection={<Plus aria-hidden="true" size={16} />} radius="xl" size="sm">
          {t("app.layout.create")}
        </Button>
      </Menu.Target>
      <Menu.Dropdown aria-label={t("app.layout.createMenuAria")}>
        <Menu.Item leftSection={<CreateMenuIcon name="system" />} onClick={onCreateSystem}>
          {t("app.layout.createSystem")}
        </Menu.Item>
        <Menu.Item component={Link} leftSection={<CreateMenuIcon name="flow" />} to={`${newFlowPath}?create=flow`}>
          {t("app.layout.createFlow")}
        </Menu.Item>
        <Menu.Item component={Link} leftSection={<CreateMenuIcon name="report" />} to={`${newFlowPath}?create=report`}>
          {t("app.layout.createReport")}
        </Menu.Item>
        <Menu.Item component={Link} leftSection={<CreateMenuIcon name="run" />} to={`${newFlowPath}?create=run`}>
          {t("app.layout.createRun")}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
