export function isControlTokenMigrationOnly(changedLines) {
  const pairs = new Map([
    [
      "min-height: 1.75rem;",
      "min-height: var(--fl-component-control-height-sm);",
    ],
    ["min-height: 2rem;", "min-height: var(--fl-component-control-height-md);"],
    ["min-width: 2rem;", "min-width: var(--fl-component-control-height-md);"],
    [
      "min-height: 2.75rem;",
      "min-height: var(--fl-component-control-height-xl);",
    ],
    [
      "min-height: 3rem;",
      "min-height: var(--fl-component-control-height-2xl);",
    ],
    ["height: 1.75rem;", "height: var(--fl-component-control-icon-sm);"],
    ["width: 1.75rem;", "width: var(--fl-component-control-icon-sm);"],
    ["height: 2rem;", "height: var(--fl-component-control-icon-md);"],
    ["width: 2rem;", "width: var(--fl-component-control-icon-md);"],
    ["height: 2.25rem;", "height: var(--fl-component-control-icon-lg);"],
    ["width: 2.25rem;", "width: var(--fl-component-control-icon-lg);"],
    ["height: 3rem;", "height: var(--fl-component-control-icon-3xl);"],
    ["width: 3rem;", "width: var(--fl-component-control-icon-3xl);"],
  ]);
  const removed = changedLines
    .filter((line) => line.startsWith("-"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  const added = changedLines
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  return (
    removed.length > 0 &&
    removed.length === added.length &&
    removed.every((line, index) => pairs.get(line) === added[index])
  );
}
