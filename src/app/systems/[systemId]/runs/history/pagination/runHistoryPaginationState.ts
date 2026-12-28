import {
  normalizeRunHistoryPage,
  runHistoryPageCount,
} from "./runHistoryPagination";

export function runHistoryPaginationState(
  requestedPage: number,
  runCount: number,
) {
  return {
    page: normalizeRunHistoryPage(requestedPage, runCount),
    pageCount: runHistoryPageCount(runCount),
  };
}
