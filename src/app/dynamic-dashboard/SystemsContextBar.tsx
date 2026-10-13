import { Alert, Button, Group, Stack, Text, TextInput } from "@mantine/core";
import { useRef } from "react";
import { useTranslation } from "../../i18n";
export function SystemsContextBar({
  name,
  open,
  canShow,
  pending,
  failed,
  search,
  filteredCount,
  totalCount,
  page,
  pages,
  onSearchChange,
  onShow,
  onClose,
  onClear,
}: {
  name: string | undefined;
  open: boolean;
  canShow: boolean;
  pending: boolean;
  failed: boolean;
  search: string;
  filteredCount: number;
  totalCount: number;
  page: number;
  pages: number;
  onSearchChange: (query: string) => void;
  onShow: () => void;
  onClose: () => void;
  onClear: () => void;
}) {
  const { t } = useTranslation();
  const searchInput = useRef<HTMLInputElement>(null);
  const hasSearch = Boolean(search.trim());
  const clearSearch = () => {
    onSearchChange("");
    searchInput.current?.focus();
  };
  return (
    <div className="systems-context-bar">
      {open && (
        <Stack gap={2} mb="xs">
          <Text size="sm" className="systems-context-bar-heading">
            {t("app.dashboard.picker.heading")}
          </Text>
          <Text size="xs" className="systems-context-bar-helper">
            {t("app.dashboard.picker.helper")}
          </Text>
          <TextInput
            ref={searchInput}
            label={t("app.dashboard.picker.search")}
            maxLength={200}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
            placeholder={t("app.dashboard.picker.searchPlaceholder")}
            type="search"
            value={search}
          />
          <Group aria-live="polite" gap="xs" role="status">
            <Text size="sm">
              {t("app.dashboard.picker.resultCount", {
                filtered: String(filteredCount),
                total: String(totalCount),
              })}
            </Text>
            {hasSearch ? (
              <Button onClick={clearSearch} size="xs" variant="subtle">
                {t("app.dashboard.picker.clearSearch")}
              </Button>
            ) : null}
          </Group>
        </Stack>
      )}
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Text
          size="sm"
          role="status"
          truncate="end"
          style={{ flex: 1, minWidth: 0 }}
        >
          {name
            ? t("app.dashboard.workspaceSystems.selected", { name })
            : t("app.dashboard.workspaceSystems.none")}
        </Text>
        <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
          {open && (
            <Text size="sm">
              {t("app.dashboard.picker.page", {
                page: String(page + 1),
                pages: String(pages),
              })}
            </Text>
          )}
          <Button
            size="xs"
            variant="default"
            disabled={pending || (!open && !canShow)}
            onClick={open ? onClose : onShow}
          >
            {t(
              open
                ? "app.dashboard.picker.close"
                : "app.dashboard.picker.change",
            )}
          </Button>
          {name && (
            <Button size="xs" variant="subtle" onClick={onClear}>
              {t("app.dashboard.workspaceSystems.clear")}
            </Button>
          )}
        </Group>
      </Group>
      {failed && (
        <Alert color="red" role="alert">
          {t("app.dashboard.picker.error")}
        </Alert>
      )}
    </div>
  );
}
