const ROOT_LAYOUT_PAGE = "/layout.next";
const APP_SHELL_LOADABLE_KEY =
  "app/ApplicationClient.tsx -> ../src/next/ApplicationLayout";

export function collectBundleFiles({
  appBuildManifest,
  reactLoadableManifest,
}) {
  const rootFiles = appBuildManifest?.pages?.[ROOT_LAYOUT_PAGE];
  if (!rootFiles?.length)
    throw new Error(`Missing files for ${ROOT_LAYOUT_PAGE}`);
  const shellFiles = reactLoadableManifest?.[APP_SHELL_LOADABLE_KEY]?.files;
  if (!shellFiles?.length)
    throw new Error(`Missing files for ${APP_SHELL_LOADABLE_KEY}`);
  return [...new Set([...rootFiles, ...shellFiles])];
}

export function evaluateBundleBudget({
  appBuildManifest,
  reactLoadableManifest,
  cssFiles,
  sizeOf,
  limits,
}) {
  const shared = collectBundleFiles({
    appBuildManifest,
    reactLoadableManifest,
  });
  const js = shared.filter((file) => file.endsWith(".js"));
  if (!js.length || !cssFiles?.length)
    throw new Error("JS and emitted CSS asset sets must not be empty");
  const measure = (files, limit) => {
    const unique = [...new Set(files)];
    const total = unique.reduce((sum, file) => sum + sizeOf(file), 0);
    return { total, limit, ok: total <= limit, fileCount: unique.length };
  };
  const groups = [
    ...Object.values(appBuildManifest.pages),
    ...Object.values(reactLoadableManifest).map((entry) => entry.files),
  ];
  const routes = groups.map((files) =>
    measure(
      [...js, ...files.filter((file) => file.endsWith(".js"))],
      limits.route,
    ),
  );
  return {
    js: measure(js, limits.js),
    css: measure(cssFiles, limits.css),
    route: routes.reduce((largest, route) =>
      route.total > largest.total ? route : largest,
    ),
  };
}
