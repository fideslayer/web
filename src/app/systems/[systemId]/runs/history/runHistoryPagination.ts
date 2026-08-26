export const RUN_HISTORY_PAGE_SIZE = 10;

export function runHistoryPageCount(runCount: number) {
  return Math.max(1, Math.ceil(runCount / RUN_HISTORY_PAGE_SIZE));
}

export function normalizeRunHistoryPage(page: number, runCount: number) {
  return Math.min(Math.max(page, 1), runHistoryPageCount(runCount));
}

export function paginateRunHistory<T>(items: T[], page: number) {
  const start =
    (normalizeRunHistoryPage(page, items.length) - 1) * RUN_HISTORY_PAGE_SIZE;
  return items.slice(start, start + RUN_HISTORY_PAGE_SIZE);
}
