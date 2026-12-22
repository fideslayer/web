export function normalizeMarkdown(value: string) {
  return value.replace(/\r\n?/g, "\n");
}
