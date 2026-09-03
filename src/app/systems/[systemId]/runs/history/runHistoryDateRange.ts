export function hasInvalidSystemRunHistoryDateRange(
  createdAfter: string,
  createdBefore: string,
) {
  return Boolean(createdAfter && createdBefore && createdAfter > createdBefore);
}
