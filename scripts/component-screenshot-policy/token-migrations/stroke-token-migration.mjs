export const strokeWidthTokens = new Map([
  ["0.0625rem", "--fl-stroke-width-default"],
  ["1px", "--fl-stroke-width-default"],
  ["0.125rem", "--fl-stroke-width-focus"],
  ["0.1875rem", "--fl-stroke-width-strong"],
  ["0.4375rem", "--fl-stroke-width-heavy"],
  ["7px", "--fl-stroke-width-heavy"],
]);

export function isStrokeTokenMigrationOnly(changedLines) {
  const removed = [];
  const added = [];
  const widths = strokeWidthTokens;
  for (const line of changedLines) {
    const value = line.slice(1).trim();
    if (line.startsWith("-")) removed.push(value);
    if (line.startsWith("+")) added.push(value);
  }
  const rawStrokeWidths = removed.map((value) =>
    [...strokeWidthTokens].find(([raw]) => value.includes(raw)),
  );
  const tokenStrokeDeclarations = added.filter((value) =>
    /^(?:border|outline|stroke-width).*var\(--fl-stroke-width-/.test(value),
  );
  if (
    removed.length > 0 &&
    rawStrokeWidths.every(Boolean) &&
    tokenStrokeDeclarations.length === removed.length &&
    rawStrokeWidths.every(([, token], index) =>
      tokenStrokeDeclarations[index].includes(`var(${token})`),
    ) &&
    added.every(
      (value) =>
        /^(?:border|outline|stroke-width).*var\(--fl-stroke-width-/.test(
          value,
        ) || value.startsWith("var("),
    )
  )
    return true;
  const declarations = (lines) => {
    const output = [];
    let declaration = "";
    for (const line of lines) {
      declaration = `${declaration} ${line}`.trim();
      if (line.endsWith(";")) {
        output.push(declaration);
        declaration = "";
      }
    }
    return declaration ? [...output, declaration] : output;
  };
  const removedDeclarations = declarations(removed);
  const addedDeclarations = declarations(added);
  if (
    removedDeclarations.length === 0 ||
    removedDeclarations.length !== addedDeclarations.length
  )
    return false;
  const expected = removedDeclarations.map((value) => {
    if (!/^(?:border|outline|stroke-width)/.test(value)) return null;
    let replaced = value;
    let changes = 0;
    for (const [raw, token] of widths) {
      if (replaced.includes(raw)) {
        replaced = replaced.replace(raw, `var(${token})`);
        changes++;
      }
    }
    return changes === 1 ? replaced : null;
  });
  return (
    expected.every(Boolean) &&
    expected.sort().join("\n") === addedDeclarations.sort().join("\n")
  );
}
