export function isLangSmithTraceUrl(url: string) {
  return url.includes("/r/") || url.includes("/traces/");
}
