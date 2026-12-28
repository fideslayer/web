// Route templates keep the shape of a request path for browser spans, without its identifiers, query, or origin.

// A path segment stays literal only when it is a short lowercase word, such as "systems" or "reports",
// or a version segment such as "v1". Digits are not allowed in words, so identifiers that start with a
// letter (for example a UUID such as "a1b2c3d4-...") are replaced with ":id" too.
// Anything else (identifiers, tokens, file names, encoded text) becomes ":id".
const LITERAL_SEGMENT = /^(?:[a-z][a-z-]{0,39}|v[0-9]{1,3})$/;

/**
 * Returns the route template for a request URL, so spans keep the route shape but not its identifiers.
 * The query string, fragment, and origin are dropped.
 * @param rawUrl The absolute or same-origin request URL.
 * @returns The path with each non-literal segment replaced by ":id", or undefined when the URL cannot be parsed.
 */
export function routeTemplateFor(rawUrl: string): string | undefined {
  let url: URL;
  try {
    url = new URL(rawUrl, globalThis.location?.origin ?? "http://localhost");
  } catch {
    // Logs the fact only: the raw URL can hold identifiers and tokens.
    console.warn("Route template not built: URL could not be parsed");
    return undefined;
  }
  return url.pathname
    .split("/")
    .map((segment) =>
      segment === "" || LITERAL_SEGMENT.test(segment) ? segment : ":id",
    )
    .join("/");
}
