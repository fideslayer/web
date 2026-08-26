export function trailingFlowReferenceQuery(value: string): string | null {
  const match = value.match(/(?:^|\s)\/([^\s/]*)$/u);
  return match ? match[1] : null;
}

export function matchingFlowReferences(
  names: readonly string[],
  query: string,
): string[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return names.filter((name) =>
    name.toLocaleLowerCase().includes(normalizedQuery),
  );
}

export function replaceTrailingFlowReference(
  value: string,
  name: string,
): string {
  return value.replace(/(?:^|\s)\/[^\s/]*$/u, (reference) => {
    const prefix = reference.startsWith(" ") ? " " : "";
    return `${prefix}/${name}`;
  });
}
