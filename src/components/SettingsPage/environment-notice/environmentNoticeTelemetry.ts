import { trace } from "@opentelemetry/api";

/**
 * Records a span when an environment save returns notices, such as a non-owner save that kept the shared list.
 * Only the count is recorded: the notice text is plain language and is never sent.
 * @param noticeCount The number of notices the save returned.
 */
export function reportEnvironmentSaveNotices(noticeCount: number): void {
  if (noticeCount <= 0) return;
  try {
    trace
      .getTracer("fideslayer-settings")
      .startSpan("settings.environment_prompts.save_notice", {
        attributes: { notice_count: Math.min(noticeCount, 100) },
      })
      .end();
  } catch (error) {
    // A save never fails on telemetry; the failure is logged with its type only.
    console.warn(
      "Save notice span not recorded",
      error instanceof Error ? error.name : "unknown",
    );
  }
}
