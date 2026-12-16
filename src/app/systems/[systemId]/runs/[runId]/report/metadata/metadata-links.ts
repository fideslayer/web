/** Appends a query string to an href. An empty search leaves the href unchanged. */
export function withSearch(href: string, search: string): string {
  return search === "" ? href : `${href}?${search}`;
}

/** Decodes a route segment. A malformed segment stays as it is instead of throwing. */
export function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}
