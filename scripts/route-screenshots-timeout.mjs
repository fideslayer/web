// Hard per-run limit for route-screenshots.mjs. A hung browser or build must fail the run,
// not hold a pre-push hook for hours.
const defaultSeconds = 1200;

export function timeoutSeconds(env) {
  const value = env.ROUTE_SCREENSHOTS_TIMEOUT_SECONDS;
  if (value === undefined || value === "") return defaultSeconds;
  const seconds = Number(value);
  if (!Number.isInteger(seconds) || seconds <= 0)
    throw new Error(
      `ROUTE_SCREENSHOTS_TIMEOUT_SECONDS must be a positive integer, got "${value}"`,
    );
  return seconds;
}

export function timeoutMessage(seconds, activeRoutes) {
  const stuck = [...activeRoutes];
  const where =
    stuck.length > 0
      ? `route ${stuck.join(", ")}`
      : "before any route started (server start or build)";
  return `route-screenshots timed out after ${seconds} s, ${where}. Raise ROUTE_SCREENSHOTS_TIMEOUT_SECONDS if the host is only slow.`;
}
