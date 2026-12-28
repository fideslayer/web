/** A short code the person can quote when they report a problem. */
export function newTraceCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

/** The trace id the registry puts in an error body, or null when the body has none. */
export function registryTraceId(body: string): string | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "trace_id" in parsed &&
      typeof parsed.trace_id === "string"
    ) {
      return parsed.trace_id;
    }
  } catch {
    // Not JSON: no registry trace id.
  }
  return null;
}
