import { Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useRef, useState } from "react";
import { useTranslation } from "../../i18n";
import { EnvironmentRow } from "./EnvironmentRow";
import type { EnvironmentEditorProps } from "./environmentSettingsEditor";

export function EnvironmentManagementEditor({
  environments,
  error,
  loading,
  selectedId,
  systemId,
  systemName,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentEditorProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string>();
  const searchInput = useRef<HTMLInputElement>(null);
  const clearSearch = () => {
    setQuery("");
    setEditingId(undefined);
    searchInput.current?.focus();
  };
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matchingEnvironments = environments
    .map((environment, index) => ({ environment, index }))
    .filter(
      ({ environment }) =>
        environment.id === editingId ||
        environment.name.toLocaleLowerCase().includes(normalizedQuery),
    );
  const hasActiveSearch = normalizedQuery.length > 0;

  return (
    <section className="settings-card environment-settings">
      {systemId && systemName ? (
        <Button onClick={() => onCreateEnvironment(systemId, systemName)}>
          {t("wf.settings.addEnvironment")}
        </Button>
      ) : null}
      {loading ? <p className="muted">{t("ui.env.loading")}</p> : null}
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      {environments.length > 0 ? (
        <>
          <TextInput
            ref={searchInput}
            label={t("ui.env.search")}
            maxLength={200}
            placeholder={t("ui.env.searchPlaceholder")}
            value={query}
            onChange={(event) => {
              setEditingId(undefined);
              setQuery(event.currentTarget.value);
            }}
          />
          <Group aria-live="polite" gap="xs" role="status">
            <Text size="sm">
              {t("ui.env.searchResultCount", {
                filtered: String(matchingEnvironments.length),
                total: String(environments.length),
              })}
            </Text>
            {hasActiveSearch ? (
              <Button size="xs" variant="subtle" onClick={clearSearch}>
                {t("ui.env.clearSearch")}
              </Button>
            ) : null}
          </Group>
        </>
      ) : null}
      <div
        className="system-environment-list"
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setEditingId(undefined);
          }
        }}
      >
        {matchingEnvironments.map(({ environment, index }) => (
          <EnvironmentRow
            environment={environment}
            index={index}
            isSelected={environment.id === selectedId}
            key={environment.id}
            removeDisabled={environments.length === 1}
            onRemove={onRemove}
            onSelect={(id) => {
              setEditingId(id);
              onSelect(id);
            }}
            onUpdate={onUpdate}
          />
        ))}
      </div>
      {hasActiveSearch && matchingEnvironments.length === 0 ? (
        <Paper className="empty" withBorder p="xl" role="status">
          <Stack align="flex-start">
            <Text>{t("ui.env.searchEmpty")}</Text>
            <Button variant="light" onClick={clearSearch}>
              {t("ui.env.clearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
