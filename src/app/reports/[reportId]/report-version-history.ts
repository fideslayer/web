import type { ImmutableVersionRecord } from "../../../apiTypes";

export function sortReportVersions(
  versions: ImmutableVersionRecord[],
): ImmutableVersionRecord[] {
  return [...versions].sort((left, right) => right.version - left.version);
}

export function formatReportVersionTimestamp(
  createdAt: string,
  locale: string,
): string {
  const timestamp = new Date(createdAt);
  if (Number.isNaN(timestamp.getTime())) return createdAt;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(timestamp);
}
