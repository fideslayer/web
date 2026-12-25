import { afterEach, describe, expect, it, vi } from "vitest";
import { trace } from "@opentelemetry/api";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { reportEnvironmentSaveNotices } from "./environmentNoticeTelemetry";

describe("reportEnvironmentSaveNotices", () => {
  afterEach(() => vi.restoreAllMocks());

  it("records one span with the notice count and no notice text", () => {
    const tracer = new WebTracerProvider().getTracer("test");
    vi.spyOn(trace, "getTracer").mockReturnValue(tracer);
    const startSpan = vi.spyOn(tracer, "startSpan");

    reportEnvironmentSaveNotices(2);

    expect(startSpan).toHaveBeenCalledWith(
      "settings.environment_prompts.save_notice",
      { attributes: { notice_count: 2 } },
    );
  });

  it("records nothing when a save returns no notices", () => {
    const getTracer = vi.spyOn(trace, "getTracer");

    reportEnvironmentSaveNotices(0);

    expect(getTracer).not.toHaveBeenCalled();
  });

  it("never throws when the tracer fails", () => {
    vi.spyOn(trace, "getTracer").mockImplementation(() => {
      throw new Error("tracer unavailable");
    });

    expect(() => reportEnvironmentSaveNotices(1)).not.toThrow();
  });
});
