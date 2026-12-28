import { Pagination } from "@mantine/core";
import { useTranslation } from "../../../../../../i18n";

type HistoryPagerProps = {
  onPageChange: (page: number) => void;
  page: number;
  pageCount: number;
};

export function HistoryPager({
  onPageChange,
  page,
  pageCount,
}: HistoryPagerProps) {
  const { t } = useTranslation();

  return (
    <Pagination
      aria-label={t("ui.system.runHistoryPagination")}
      getControlProps={(pageNumber) => ({
        "aria-label": t("ui.system.runHistoryPage", {
          page: String(pageNumber),
        }),
      })}
      mx="auto"
      onChange={onPageChange}
      total={pageCount}
      value={page}
    />
  );
}
