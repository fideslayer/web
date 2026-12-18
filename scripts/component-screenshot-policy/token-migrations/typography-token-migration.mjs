const typographyTokenMigrationPairs = new Map([
  [
    "font-size: 0.625rem;",
    "font-size: var(--fl-typography-font-size-caption);",
  ],
  ["font-size: 0.6875rem;", "font-size: var(--fl-typography-font-size-label);"],
  ["font-size: 0.75rem;", "font-size: var(--fl-typography-font-size-body-xs);"],
  [
    "font-size: 0.8125rem;",
    "font-size: var(--fl-typography-font-size-body-sm);",
  ],
  [
    "font-size: 0.875rem;",
    "font-size: var(--fl-typography-font-size-body-md);",
  ],
  ["font-size: 1rem;", "font-size: var(--fl-typography-font-size-body-lg);"],
  [
    "font-size: 1.125rem;",
    "font-size: var(--fl-typography-font-size-heading-sm);",
  ],
  [
    "font-size: 1.25rem;",
    "font-size: var(--fl-typography-font-size-heading-md);",
  ],
  [
    "font-size: 1.5rem;",
    "font-size: var(--fl-typography-font-size-heading-lg);",
  ],
  [
    "font-size: 1.75rem;",
    "font-size: var(--fl-typography-font-size-display-sm);",
  ],
  [
    "font-size: 1.875rem;",
    "font-size: var(--fl-typography-font-size-display-md);",
  ],
  [
    "font-size: 3.5rem;",
    "font-size: var(--fl-typography-font-size-display-lg);",
  ],
  [
    "font-weight: 400;",
    "font-weight: var(--fl-typography-font-weight-regular);",
  ],
  [
    "font-weight: 500;",
    "font-weight: var(--fl-typography-font-weight-medium);",
  ],
  [
    "font-weight: 600;",
    "font-weight: var(--fl-typography-font-weight-semibold);",
  ],
  ["font-weight: 700;", "font-weight: var(--fl-typography-font-weight-bold);"],
  ["font-weight: 800;", "font-weight: var(--fl-typography-font-weight-heavy);"],
  [
    "line-height: 1.2;",
    "line-height: var(--fl-typography-line-height-compact);",
  ],
  [
    "line-height: 1.45;",
    "line-height: var(--fl-typography-line-height-default);",
  ],
  [
    "line-height: 1.6;",
    "line-height: var(--fl-typography-line-height-relaxed);",
  ],
]);

export function isTypographyTokenMigrationOnly(changedLines) {
  const removed = [];
  const added = [];
  for (const line of changedLines) {
    const value = line.slice(1).trim();
    if (line.startsWith("-")) removed.push(value);
    if (line.startsWith("+")) added.push(value);
  }
  if (removed.length === 0 || removed.length !== added.length) return false;
  const expectedAdds = removed.map((value) => {
    const hasImportant = value.endsWith(" !important;");
    const normalized = hasImportant
      ? value.replace(" !important;", ";")
      : value;
    const expected = typographyTokenMigrationPairs.get(normalized);
    return hasImportant && expected
      ? expected.replace(";", " !important;")
      : expected;
  });
  return (
    expectedAdds.every(Boolean) &&
    expectedAdds.sort().join("\n") === added.sort().join("\n")
  );
}
