export function currentSystemNavigationPath(
  pathname: string | null,
  paths: readonly string[],
  aliases = new Map<string, readonly string[]>(),
): string | undefined {
  if (!pathname) return undefined;

  return paths
    .flatMap((canonicalPath) =>
      [canonicalPath, ...(aliases.get(canonicalPath) ?? [])].map(
        (matchPath) => ({
          canonicalPath,
          matchPath,
        }),
      ),
    )
    .filter(
      ({ matchPath }) =>
        pathname === matchPath || pathname.startsWith(`${matchPath}/`),
    )
    .sort((left, right) => right.matchPath.length - left.matchPath.length)[0]
    ?.canonicalPath;
}
