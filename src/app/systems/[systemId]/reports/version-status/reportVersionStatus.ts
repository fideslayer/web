import type { ImmutableVersionRecord } from "../../../../../apiTypes";

export function latestReportVersion(
  versions: ImmutableVersionRecord[],
): ImmutableVersionRecord | null {
  return versions.reduce<ImmutableVersionRecord | null>(
    (latest, version) =>
      latest === null || version.version > latest.version ? version : latest,
    null,
  );
}
