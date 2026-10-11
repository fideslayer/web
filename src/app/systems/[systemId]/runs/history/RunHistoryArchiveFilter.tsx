import { NativeSelect } from "@mantine/core";
import { useTranslation } from "../../../../../i18n";
import { archiveFilterSchema } from "./runHistoryArchive";
import type { SystemRunHistoryFilters } from "./historyFilterState";

export function RunHistoryArchiveFilter({
  value,
  onChange,
}: {
  value: SystemRunHistoryFilters["archive"];
  onChange: (value: SystemRunHistoryFilters["archive"]) => void;
}) {
  const { t } = useTranslation();
  return (
    <NativeSelect
      label={t("ui.system.filterArchive")}
      value={value}
      data={[
        { value: "all", label: t("ui.system.archiveAll") },
        { value: "unarchived", label: t("ui.system.archiveUnarchived") },
        { value: "archived", label: t("ui.system.archiveArchived") },
      ]}
      onChange={(event) => {
        const result = archiveFilterSchema.safeParse(event.currentTarget.value);
        if (result.success) onChange(result.data);
      }}
    />
  );
}
