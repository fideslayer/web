import {
  componentFromPath,
  globalScreenshotPaths,
  isComponentScreenshot,
  isComponentVisualSource,
  isGlobalVisualSource,
  normalizePath,
} from "./visual-scope.mjs";

export function evaluateScreenshotPolicy(paths) {
  const changedPaths = [
    ...new Set(paths.map(normalizePath).filter(Boolean)),
  ].sort();
  const screenshotComponents = new Set(
    changedPaths
      .filter(isComponentScreenshot)
      .map(componentFromPath)
      .filter(Boolean),
  );
  const visualComponents = new Set(
    changedPaths
      .filter(isComponentVisualSource)
      .map(componentFromPath)
      .filter(Boolean),
  );
  const changedScreenshots = changedPaths.filter(isComponentScreenshot);
  const missingGlobalScreenshots = changedPaths.filter(isGlobalVisualSource);
  const changedGlobalScreenshots = changedPaths.filter((path) =>
    globalScreenshotPaths.has(path),
  );
  const componentsMissingScreenshots = [...visualComponents]
    .filter((component) => !screenshotComponents.has(component))
    .sort();

  if (changedScreenshots.length > 0) {
    missingGlobalScreenshots.length = 0;
  }

  return {
    ok:
      componentsMissingScreenshots.length === 0 &&
      (missingGlobalScreenshots.length === 0 ||
        changedGlobalScreenshots.length > 0),
    changedScreenshots,
    changedGlobalScreenshots,
    componentsMissingScreenshots,
    missingGlobalScreenshots,
  };
}
