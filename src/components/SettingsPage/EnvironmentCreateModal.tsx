import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useTranslation } from "../../i18n";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

interface EnvironmentCreateModalProps {
  createDraft: {
    systemId: string;
    systemName: string;
    name: string;
    siteUrl: string;
    initialPrompt: string;
  };
  createError: string | null;
  fixedSystemName?: string;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: {
    systemId: string;
    systemName: string;
    name: string;
    siteUrl: string;
    initialPrompt: string;
  }) => void;
}

export function EnvironmentCreateModal({
  createDraft,
  createError,
  fixedSystemName,
  onClose,
  onCreate,
  onDraftChange,
}: EnvironmentCreateModalProps) {
  const { t } = useTranslation();
  const systemName = fixedSystemName ?? createDraft.systemName;
  return (
    <Modal
      centered
      opened
      onClose={onClose}
      title={<Title order={3}>{t("wf.settings.addEnvironment")}</Title>}
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {t("ui.env.environmentsNote")}
        </Text>
        {createError ? (
          <Alert color="red" role="alert">
            {createError}
          </Alert>
        ) : null}
        {!fixedSystemName ? (
          <TextInput
            autoFocus
            label={t("wf.settings.systemName")}
            placeholder={t("wf.settings.marketingWebsite")}
            value={createDraft.systemName}
            onChange={(event) =>
              onDraftChange({ ...createDraft, systemName: event.target.value })
            }
          />
        ) : (
          <Text size="sm">
            {t("wf.setup.system")}: {systemName}
          </Text>
        )}
        <TextInput
          autoFocus={Boolean(fixedSystemName)}
          label={t("wf.settings.environmentName")}
          placeholder={t("wf.settings.environmentName")}
          value={createDraft.name}
          onChange={(event) =>
            onDraftChange({ ...createDraft, name: event.target.value })
          }
        />
        <TextInput
          label={t("wf.settings.targetUrl")}
          placeholder={t("wf.settings.targetUrl")}
          value={createDraft.siteUrl}
          onChange={(event) =>
            onDraftChange({ ...createDraft, siteUrl: event.target.value })
          }
        />
        <label>
          {t("wf.settings.initialPrompt")}
          <MarkdownEditor
            ariaLabel={t("wf.settings.initialPrompt")}
            minRows={5}
            placeholder={t("wf.settings.initialPrompt")}
            value={createDraft.initialPrompt}
            onChange={(initialPrompt) =>
              onDraftChange({ ...createDraft, initialPrompt })
            }
          />
        </label>
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            {t("wf.settings.cancel")}
          </Button>
          <Button onClick={onCreate}>
            {t("wf.settings.createEnvironment")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
