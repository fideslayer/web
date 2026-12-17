// A failing close must not replace the capture failure, or skip other cleanup.
export async function withScreenshotCleanup(capture, cleanups) {
  const errors = [];
  let result;
  try {
    result = await capture();
  } catch (error) {
    errors.push(error);
  }
  for (const cleanup of cleanups) {
    try {
      await cleanup();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) {
    throw new AggregateError(errors, "Screenshot capture/cleanup failed", {
      cause: errors[0],
    });
  }
  return result;
}
