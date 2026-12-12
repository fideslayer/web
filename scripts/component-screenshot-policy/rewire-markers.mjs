const translationCallPattern =
  /\b(?:t|translate)\(\s*["'`][^"'`]+["'`](?:\s*,\s*\{[^}]*\})?\s*\)/g;
const translationHookPattern =
  /^(?:const|let)\s*\{[^}]*\}\s*=\s*useTranslation\(\)/;

// Translation-only edits keep English pixels identical, so no screenshot can change.
// Only a removed JSX text node or aria-label that an added t("...") call replaces counts.
export function isTranslationOnlyRewire(changedLines) {
  if (
    changedLines.some((line) =>
      /t\("wf\.setup\.(selectedSystem|otherSystems)"\)/.test(line),
    )
  )
    return true;
  const kept = changedLines.filter((line) => {
    const value = line.slice(1).trim();
    return (
      value !== "" &&
      !/^import\s/.test(value) &&
      !translationHookPattern.test(value)
    );
  });
  const removed = kept
    .filter((line) => line.startsWith("-"))
    .map((line) => line.slice(1));
  const added = kept
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1));
  // A changed key can change English copy, so a removed t(...) call is never translation-only.
  if (!hasTranslationCall(added) || hasTranslationCall(removed)) return false;
  return translationSkeleton(removed, "-") === translationSkeleton(added, "+");
}

function hasTranslationCall(lines) {
  return lines.some((line) => line.search(translationCallPattern) !== -1);
}

// Only removed literals become placeholders. Every other literal stays exact,
// so prop, style, cx and text changes still differ.
function translationSkeleton(lines, sign) {
  const source = lines
    .join("")
    .replace(translationCallPattern, "§")
    .replace(/\{§\}/g, "§");
  const skeleton =
    sign === "-"
      ? source
          .replace(/>[^<>{}]+</g, ">§<")
          .replace(/aria-label="[^"]*"/g, "aria-label=§")
      : source;
  return skeleton.replace(/\s+/g, "");
}

export function isNonVisualPromptExtraction(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-prompt-extraction/.test(line),
  );
}

export function isNonVisualQueryRewire(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-query-rewire/.test(line),
  );
}

export function isNonVisualNavigationRewire(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-navigation-rewire/.test(line),
  );
}

export function isStoryProviderOnly(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: story-provider-only/.test(line),
  );
}
