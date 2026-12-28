import { TextInput } from "@mantine/core";
import { useTranslation } from "../../../../../../i18n";
import { hasInvalidSystemRunHistoryDateRange } from "./runHistoryDateRange";

type RunHistoryDateRangeFiltersProps = {
  createdAfter: string;
  createdBefore: string;
  onCreatedAfterChange: (createdAfter: string) => void;
  onCreatedBeforeChange: (createdBefore: string) => void;
};

export function RunHistoryDateRangeFilters({
  createdAfter,
  createdBefore,
  onCreatedAfterChange,
  onCreatedBeforeChange,
}: RunHistoryDateRangeFiltersProps) {
  const { t } = useTranslation();
  const dateRangeError = hasInvalidSystemRunHistoryDateRange(
    createdAfter,
    createdBefore,
  )
    ? t("ui.system.runHistoryInvalidDateRange")
    : undefined;

  return (
    <>
      <TextInput
        error={dateRangeError}
        label={t("ui.system.filterCreatedAfter")}
        onChange={(event) => onCreatedAfterChange(event.currentTarget.value)}
        type="date"
        value={createdAfter}
      />
      <TextInput
        error={dateRangeError}
        label={t("ui.system.filterCreatedBefore")}
        onChange={(event) => onCreatedBeforeChange(event.currentTarget.value)}
        type="date"
        value={createdBefore}
      />
    </>
  );
}
