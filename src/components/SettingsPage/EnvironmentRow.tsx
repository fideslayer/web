import { Button, Card, Group, Stack, Text, TextInput } from "@mantine/core";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useTranslation } from "../../i18n";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

interface EnvironmentRowProps {
  environment: EnvironmentPromptDraft;
  index: number;
  isSelected: boolean;
  removeDisabled: boolean;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function EnvironmentRow({
  environment,
  index,
  isSelected,
  removeDisabled,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentRowProps) {
  const { t } = useTranslation();
  const environmentLabel = `${t("ui.env.environment")} ${index + 1}`;
  return (
    <Card
      withBorder
      shadow={isSelected ? "sm" : undefined}
      onFocus={() => onSelect(environment.id)}
    >
      <Stack gap="sm">
        <Group justify="space-between">
          <div>
            <Text size="xs" c="dimmed">
              {environmentLabel}
            </Text>
            <Text fw={600}>{environment.name.trim() || t("ui.env.none")}</Text>
          </div>
          <Button
            color="red"
            disabled={removeDisabled}
            variant="subtle"
            onClick={() => onRemove(environment.id)}
          >
            {t("wf.settings.removeEnvironment")}
          </Button>
        </Group>
        <TextInput
          label={t("wf.settings.environmentName")}
          value={environment.name}
          onChange={(event) =>
            onUpdate(environment.id, { name: event.target.value })
          }
        />
        <TextInput
          label={t("wf.settings.targetUrl")}
          placeholder={t("wf.settings.targetUrl")}
          value={environment.siteUrl ?? ""}
          onChange={(event) =>
            onUpdate(environment.id, { siteUrl: event.target.value })
          }
        />
        <label>
          {t("wf.settings.initialPrompt")}
          <MarkdownEditor
            ariaLabel={t("wf.settings.initialPrompt")}
            minRows={4}
            value={environment.initialPrompt}
            onChange={(initialPrompt) =>
              onUpdate(environment.id, { initialPrompt })
            }
          />
        </label>
      </Stack>
    </Card>
  );
}
