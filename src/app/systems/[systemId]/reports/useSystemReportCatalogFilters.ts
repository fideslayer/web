import { useSearchParams } from "react-router-dom";
import type { Flow, SystemReport } from "../../../../apiTypes";
import {
  activeUnusedReportsFilterFromSearchParameters,
  filterSystemReports,
  filterUnusedSystemReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
  unusedReportsFilterFromSearchParameters,
} from "./reportCatalogSearch";

type UseSystemReportCatalogFiltersInput = {
  flows: Flow[];
  reports: SystemReport[];
  usageFilterAvailable: boolean;
};

export function useSystemReportCatalogFilters({
  flows,
  reports,
  usageFilterAvailable,
}: UseSystemReportCatalogFiltersInput) {
  const [searchParameters, setSearchParameters] = useSearchParams();
  const query = reportCatalogSearchFromSearchParameters(searchParameters);
  const requestedUnusedOnly =
    unusedReportsFilterFromSearchParameters(searchParameters);
  const unusedOnly = activeUnusedReportsFilterFromSearchParameters(
    searchParameters,
    usageFilterAvailable,
  );
  const searchFilteredReports = filterSystemReports(reports, query);
  const filteredReports =
    unusedOnly && usageFilterAvailable
      ? filterUnusedSystemReports(searchFilteredReports, flows)
      : searchFilteredReports;

  const setQuery = (nextQuery: string) => {
    setSearchParameters(
      serializeReportCatalogSearch(nextQuery, requestedUnusedOnly),
      {
        replace: true,
      },
    );
  };
  const setUnusedOnly = (nextUnusedOnly: boolean) => {
    setSearchParameters(serializeReportCatalogSearch(query, nextUnusedOnly), {
      replace: true,
    });
  };
  const clearFilters = () => {
    setSearchParameters({}, { replace: true });
  };

  return {
    clearFilters,
    filteredReports,
    query,
    setQuery,
    setUnusedOnly,
    unusedOnly,
  };
}
