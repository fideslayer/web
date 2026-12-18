export function isTranslationOnlyRewire(changedLines) {
  return changedLines.some((line) =>
    /t\("wf\.setup\.(selectedSystem|otherSystems)"\)/.test(line),
  );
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
