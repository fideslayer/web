/** Appends a query string to an href. An empty search leaves the href unchanged. */
export function withSearch(href: string, search: string): string {
  return search === "" ? href : `${href}?${search}`;
}
