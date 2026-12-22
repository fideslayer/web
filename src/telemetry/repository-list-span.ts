/** Name of the app span that records a failed repository list. The hook starts it; the exporter keeps it. */
export const REPOSITORY_LIST_FAILED_SPAN = "system.repositories.list_failed";

/** Route template of the repository list. The exporter keeps only this template. */
export const REPOSITORY_LIST_TEMPLATE =
  "/systems/{system_id}/github-repositories";
