/**
 * Keeps the page query string on a link between the verdict, report, flow and metadata pages.
 * The gate pages read ?sha= (and repository, pr) from the URL, so a link must carry it.
 * @param href the target path
 * @param search the current page query string, without the "?"
 * @returns the path with the query string appended when one exists
 */
export function withSearch(href: string, search: string): string {
  return search ? `${href}?${search}` : href;
}

// shortcut: the flow and metadata pages come from #997 and #1007; set each to true when its route lands.
export const REPORT_SUBPAGES = { flow: false, metadata: false } as const;
