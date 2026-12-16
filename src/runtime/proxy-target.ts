const localApiRoutes =
  /^\/api\/(internal|healthz|config|oauth-authorization-server)(\/|$)/;

type Environment = Record<string, string | undefined>;

function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function origin(
  environment: Environment,
  names: string[],
  fallback: string,
): string {
  for (const name of names) {
    const value = environment[name]?.trim();
    if (value) return value.replace(/\/+$/, "");
  }
  return fallback;
}

/** The OTLP collector origin set at runtime, or undefined when tracing is not wired up. */
export function collectorOrigin(environment: Environment): string | undefined {
  return (
    origin(
      environment,
      ["OTEL_COLLECTOR_ORIGIN", "VITE_OTEL_COLLECTOR_ORIGIN"],
      "",
    ) || undefined
  );
}

/**
 * Upstream URL for a proxied path, read from the environment at request time.
 * Returns undefined for paths this app serves itself, and null when the path is
 * a PostHog proxy path with no key set, or /v1/traces with no collector origin (proxy off).
 */
export function resolveProxyTarget(
  pathname: string,
  search: string,
  environment: Environment,
): string | null | undefined {
  if (localApiRoutes.test(pathname)) return undefined;
  const suffix = `${pathname}${search}`;

  if (under(pathname, "/api/copilotkit")) {
    return `${origin(environment, ["AGENT_RUNTIME_ORIGIN", "VITE_AGENT_RUNTIME_ORIGIN"], "http://user-facing-agent-runtime:8787")}${suffix}`;
  }
  if (under(pathname, "/api") || under(pathname, "/artifacts")) {
    return `${origin(environment, ["API_ORIGIN", "VITE_API_ORIGIN"], "http://api:8787")}${suffix}`;
  }
  if (under(pathname, "/v1/traces")) {
    const collector = collectorOrigin(environment);
    return collector ? `${collector}${suffix}` : null;
  }
  if (under(pathname, "/ingest")) {
    const key =
      environment.VITE_POSTHOG_KEY ?? environment.NEXT_PUBLIC_VITE_POSTHOG_KEY;
    if (!key?.trim()) return null;
    const rest = pathname.slice("/ingest".length);
    const host =
      rest.startsWith("/static/") || rest.startsWith("/array/")
        ? "https://eu-assets.i.posthog.com"
        : "https://eu.i.posthog.com";
    return `${host}${rest}${search}`;
  }
  return undefined;
}
