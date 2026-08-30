import type { ImmutableVersionRecord } from "../../../apiTypes";

export function sortReportVersions(
  versions: ImmutableVersionRecord[],
): ImmutableVersionRecord[] {
  return [...versions].sort((left, right) => right.version - left.version);
}

export function formatReportVersionTimestamp(createdAt: string): string {
  const timestamp = new Date(createdAt);
  if (Number.isNaN(timestamp.getTime())) return createdAt;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(timestamp);
}
