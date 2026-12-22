import { useCatalogSearchParameters } from "../../../../catalog-search/use-catalog-search-parameters";
import type { Flow, SystemReport } from "../../../../../apiTypes";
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
  const { searchParameters, replaceSearchParameters } =
    useCatalogSearchParameters();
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
    replaceSearchParameters(
      serializeReportCatalogSearch(nextQuery, requestedUnusedOnly),
    );
  };
  const setUnusedOnly = (nextUnusedOnly: boolean) => {
    replaceSearchParameters(
      serializeReportCatalogSearch(query, nextUnusedOnly),
    );
  };
  const clearFilters = () => {
    replaceSearchParameters({});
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
