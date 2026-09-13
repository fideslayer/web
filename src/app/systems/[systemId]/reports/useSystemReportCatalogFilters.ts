import { useSearchParams } from "react-router-dom";
import type { Flow, SystemReport } from "../../../../apiTypes";
import {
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
  const unusedOnly = unusedReportsFilterFromSearchParameters(searchParameters);
  const searchFilteredReports = filterSystemReports(reports, query);
  const filteredReports =
    unusedOnly && usageFilterAvailable
      ? filterUnusedSystemReports(searchFilteredReports, flows)
      : searchFilteredReports;

  const setQuery = (nextQuery: string) => {
    setSearchParameters(serializeReportCatalogSearch(nextQuery, unusedOnly), {
      replace: true,
    });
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
