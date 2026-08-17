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
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";

interface EnvironmentCreateModalProps {
  createDraft: EnvironmentPromptDraft;
  createError: string | null;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: EnvironmentPromptDraft) => void;
}

export function EnvironmentCreateModal({
  createDraft,
  createError,
  onClose,
  onCreate,
  onDraftChange,
}: EnvironmentCreateModalProps) {
  const { t } = useTranslation();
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
        <TextInput
          autoFocus
          label={t("wf.settings.environmentName")}
          placeholder={t("wf.settings.environmentName")}
          value={createDraft.name}
          onChange={(event) =>
            onDraftChange({ ...createDraft, name: event.target.value })
          }
        />
        <label>
          {t("wf.settings.initialPrompt")}
          <MarkdownEditor
            ariaLabel={t("wf.settings.initialPrompt")}
            minRows={5}
            placeholder={t("wf.settings.initialPrompt")}
            value={createDraft.prompt}
            onChange={(prompt) => onDraftChange({ ...createDraft, prompt })}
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
