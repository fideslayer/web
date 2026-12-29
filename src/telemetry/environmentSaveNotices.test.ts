import { afterEach, describe, expect, it, vi } from "vitest";
import { trace, type TracerProvider } from "@opentelemetry/api";
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { reportEnvironmentSaveNotices } from "./environmentSaveNotices";

afterEach(() => {
  trace.disable();
  vi.restoreAllMocks();
});

describe("reportEnvironmentSaveNotices", () => {
  it("records one span with the notice count and no notice text", () => {
    const exporter = new InMemorySpanExporter();
    trace.setGlobalTracerProvider(
      new WebTracerProvider({
        spanProcessors: [new SimpleSpanProcessor(exporter)],
      }),
    );

    reportEnvironmentSaveNotices(2);

    const spans = exporter.getFinishedSpans();
    expect(spans.map((span) => span.name)).toEqual([
      "settings.environment_prompts.save_notice",
    ]);
    expect(spans[0].attributes).toEqual({ notice_count: 2 });
  });

  it("records nothing when a save returns no notices", () => {
    let requests = 0;
    const counting: TracerProvider = {
      getTracer: () => {
        requests += 1;
        return new WebTracerProvider().getTracer("unused");
      },
    };
    trace.setGlobalTracerProvider(counting);

    reportEnvironmentSaveNotices(0);

    expect(requests).toBe(0);
  });

  it("never throws when the tracer fails and logs the failure type", () => {
    const failing: TracerProvider = {
      getTracer: () => {
        throw new Error("tracer unavailable");
      },
    };
    trace.setGlobalTracerProvider(failing);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(() => reportEnvironmentSaveNotices(1)).not.toThrow();
    expect(warn.mock.calls).toEqual([
      ["Save notice span not recorded", "Error"],
    ]);
  });
});
