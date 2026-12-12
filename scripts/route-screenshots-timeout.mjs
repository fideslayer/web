// Hard per-run limit for route-screenshots.mjs. A hung browser or build must fail the run,
// not hold a pre-push hook for hours.
const defaultSeconds = 1200;

export function timeoutSeconds(env) {
  const value = env.ROUTE_SCREENSHOTS_TIMEOUT_SECONDS;
  if (value === undefined || value === "") return defaultSeconds;
  const seconds = Number(value);
  // setTimeout clamps delays above 2^31-1 ms to 1 ms, which would fail the run at once.
  if (!Number.isInteger(seconds) || seconds <= 0 || seconds > 2_000_000)
    throw new Error(
      `ROUTE_SCREENSHOTS_TIMEOUT_SECONDS must be an integer from 1 to 2000000, got "${value}"`,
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
