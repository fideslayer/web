export function screenshotPathCollisions(stories) {
  const storyIdsByPath = new Map();

  for (const story of stories) {
    const storyIds = storyIdsByPath.get(story.screenshotPath) ?? [];
    storyIds.push(story.id);
    storyIdsByPath.set(story.screenshotPath, storyIds);
  }

  return [...storyIdsByPath]
    .filter(([, storyIds]) => storyIds.length > 1)
    .map(([path, storyIds]) => ({ path, storyIds }))
    .toSorted((left, right) => left.path.localeCompare(right.path));
}
