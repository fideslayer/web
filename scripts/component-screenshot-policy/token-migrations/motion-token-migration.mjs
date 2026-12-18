const motionTokenMigrationPairs = new Map([
  [
    "opacity 120ms ease,",
    "opacity var(--fl-motion-duration-quick) var(--fl-motion-easing-default),",
  ],
  [
    "transform 120ms ease;",
    "transform var(--fl-motion-duration-quick) var(--fl-motion-easing-default);",
  ],
  [
    "border-color 160ms ease,",
    "border-color var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "background-color 160ms ease,",
    "background-color var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "transform 160ms ease,",
    "transform var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "transform 160ms ease;",
    "transform var(--fl-motion-duration-fast) var(--fl-motion-easing-default);",
  ],
  [
    "box-shadow 160ms ease,",
    "box-shadow var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "box-shadow 160ms ease;",
    "box-shadow var(--fl-motion-duration-fast) var(--fl-motion-easing-default);",
  ],
  [
    "transition: height 220ms ease;",
    "transition: height var(--fl-motion-duration-default) var(--fl-motion-easing-default);",
  ],
  [
    "transition: width 220ms ease;",
    "transition: width var(--fl-motion-duration-default) var(--fl-motion-easing-default);",
  ],
  [
    "animation: confidence-spin 0.8s linear infinite;",
    "animation: confidence-spin var(--fl-motion-duration-long) var(--fl-motion-easing-linear) infinite;",
  ],
  [
    "animation: auth-callback-spin 900ms linear infinite;",
    "animation: auth-callback-spin var(--fl-motion-duration-slow) var(--fl-motion-easing-linear) infinite;",
  ],
  [
    "animation: auth-callback-progress 1.8s ease-in-out infinite;",
    "animation: auth-callback-progress var(--fl-motion-duration-slower) var(--fl-motion-easing-emphasized) infinite;",
  ],
]);

export function isMotionTokenMigrationOnly(changedLines) {
  const declarations = (lines) => {
    const result = [];
    let declaration = "";
    for (const line of lines) {
      declaration = `${declaration} ${line.slice(1).trim()}`.trim();
      if (line.trim().endsWith(";")) {
        result.push(declaration);
        declaration = "";
      }
    }
    return declaration ? [...result, declaration] : result;
  };
  const removed = declarations(
    changedLines.filter((line) => line.startsWith("-")),
  );
  const added = declarations(
    changedLines.filter((line) => line.startsWith("+")),
  );
  const expected = removed.map((line) => {
    let tokenized = line;
    for (const [raw, token] of motionTokenMigrationPairs)
      tokenized = tokenized.replace(raw, token);
    return tokenized === line ? null : tokenized;
  });
  return (
    expected.length > 0 &&
    expected.every(Boolean) &&
    expected.length === added.length &&
    expected.sort().join("\n") === added.sort().join("\n")
  );
}
