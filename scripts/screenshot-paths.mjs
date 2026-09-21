import { dirname, join, resolve } from "node:path";

export const dashboardPluginsRoot = "src/app/dynamic-dashboard/plugins";

export function storyScreenshotPath(webRoot, story) {
  if (typeof story.importPath !== "string") {
    throw new Error(`Story ${story.id} is missing importPath`);
  }
  const sourcePath = resolve(webRoot, story.importPath);
  const allowedRoots = ["src/components", dashboardPluginsRoot];
  if (
    !allowedRoots.some((root) =>
      sourcePath.startsWith(`${resolve(webRoot, root)}/`),
    )
  ) {
    throw new Error(
      `Story ${story.id} importPath is outside allowed screenshot roots: ${story.importPath}`,
    );
  }
  const name = story.name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  if (!name) throw new Error(`Story ${story.id} has an empty screenshot name`);
  return join(dirname(sourcePath), "screenshots", `${name}.png`);
}

export function assertPluginStories(webRoot, pluginNames, stories) {
  for (const name of pluginNames) {
    const owner = resolve(webRoot, dashboardPluginsRoot, name);
    if (
      !stories.some(
        (story) =>
          dirname(storyScreenshotPath(webRoot, story)) ===
          join(owner, "screenshots"),
      )
    ) {
      throw new Error(
        `Dashboard plugin ${name} needs a colocated Storybook story`,
      );
    }
  }
}

export function pluginCoverageFailures(paths) {
  const plugins = new Map();
  for (const path of paths) {
    if (!path.startsWith(`${dashboardPluginsRoot}/`)) continue;
    const [name, ...segments] = path
      .slice(dashboardPluginsRoot.length + 1)
      .split("/");
    if (segments.length === 0) continue;
    const files = plugins.get(name) ?? [];
    files.push(segments.join("/"));
    plugins.set(name, files);
  }
  return [...plugins].flatMap(([name, files]) => {
    const failures = [];
    if (!files.some((file) => /^[^/]+\.stories\.tsx?$/.test(file))) {
      failures.push(
        `Dashboard plugin ${name} needs a colocated Storybook story`,
      );
    }
    if (!files.some((file) => /^screenshots\/[^/]+\.png$/.test(file))) {
      failures.push(`Dashboard plugin ${name} needs a committed screenshot`);
    }
    return failures;
  });
}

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
