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

const elevationTokenMigrationPairs = new Map([
  [
    "box-shadow: 0 1rem 2.5rem rgb(0 0 0 / 24%);",
    "box-shadow: var(--fl-elevation-dropdown);",
  ],
  [
    "box-shadow: 0 1.125rem 2.75rem rgb(0 0 0 / 14%);",
    "box-shadow: var(--fl-elevation-raised);",
  ],
  [
    "box-shadow: 0 0.75rem 1.875rem rgba(15, 23, 42, 0.18);",
    "box-shadow: var(--fl-elevation-popover);",
  ],
  [
    "box-shadow: 0 1.5rem 5rem rgba(2, 6, 23, 0.45);",
    "box-shadow: var(--fl-elevation-modal);",
  ],
]);

export function isElevationTokenMigrationOnly(changedLines) {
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
    removed.every(
      (line, index) => elevationTokenMigrationPairs.get(line) === added[index],
    )
  );
}
