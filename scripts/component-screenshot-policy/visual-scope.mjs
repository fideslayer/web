const globalVisualPaths = new Set([
  "app/layout.next.tsx",
  "src/next/ApplicationLayout.tsx",
  "src/app-shell-styles/app-shell.css",
  "src/styles.css",
  "src/theme.css",
  "src/theme-mode/theme.ts",
  "src/components/UserFacingAgent/styles/agent-surface.css",
  "src/components/UserFacingAgent/AgentAssistantPage.tsx",
  "src/components/UserFacingAgent/AgentScreenshotFixture.tsx",
  "src/components/UserFacingAgent/UserFacingAgentShell.tsx",
  "src/components/UserFacingAgent/UserFacingAgent.tsx",
]);
export const globalScreenshotPaths = new Set([
  "screenshots/app-shell/navbar-desktop.png",
  "screenshots/app-shell/navbar-mobile.png",
  "app/assistant/screenshots/default.desktop.png",
  "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default.desktop.png",
]);

export function normalizePath(path) {
  return path.replaceAll("\\", "/");
}

export function componentFromPath(path) {
  const normalized = normalizePath(path);
  const plugin = normalized.match(
    /^src\/app\/dynamic-dashboard\/plugins\/([^/]+)\//,
  )?.[1];
  return plugin
    ? `plugin:${plugin}`
    : (normalized.match(/^src\/components\/([^/]+)\//)?.[1] ?? null);
}

export function isComponentScreenshot(path) {
  return /^src\/(?:components|app\/dynamic-dashboard\/plugins)\/[^/]+(?:\/[^/]+)*\/screenshots\/.*\.png$/.test(
    normalizePath(path),
  );
}

export function isComponentVisualSource(path) {
  const normalized = normalizePath(path);
  if (!componentFromPath(normalized)) {
    return false;
  }
  if (isComponentScreenshot(normalized)) {
    return false;
  }
  if (/\.browser\.(test|spec)\.(tsx|jsx)$/.test(normalized)) {
    return false;
  }
  // Test-support fixtures never ship to users.
  if (/\.browser-test-fixture\.(tsx|jsx)$/.test(normalized)) {
    return false;
  }
  return /\.(css|tsx|jsx)$/.test(normalized);
}

export function isGlobalVisualSource(path) {
  return globalVisualPaths.has(normalizePath(path));
}
