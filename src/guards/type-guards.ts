export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isOneOf<const Value extends string>(
  value: string,
  values: readonly Value[],
): value is Value {
  return values.some((candidate) => candidate === value);
}
