import { trace } from "@opentelemetry/api";

/** The span name the browser exporter keeps. Changing it changes what is exported. */
export const noticeSpanName = "settings.environment_prompts.save_notice";

/**
 * Records a span when an environment save returns notices, such as a non-owner save that kept the shared list.
 * Only the count is recorded: the notice text is plain language and is never sent.
 * @param noticeCount The number of notices the save returned.
 */
export function reportEnvironmentSaveNotices(noticeCount: number): void {
  if (noticeCount <= 0) return;
  const count = Math.min(noticeCount, 100);
  try {
    trace
      .getTracer("fideslayer-settings")
      .startSpan(noticeSpanName, {
        attributes: { notice_count: count },
      })
      .end();
    // One fixed line beside the span: a log signal with the count, never the notice text.
    console.info("Save notice span recorded", { notice_count: count });
  } catch (error) {
    // A save never fails on telemetry; the failure is logged with its type only.
    console.warn(
      "Save notice span not recorded",
      error instanceof Error ? error.name : "unknown",
    );
  }
}
