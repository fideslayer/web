import { afterEach, describe, expect, it } from "vitest";
import { trace, type TracerProvider } from "@opentelemetry/api";
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { reportEnvironmentSaveNotices } from "./environmentNoticeTelemetry";

const originalWarn = console.warn;
const originalInfo = console.info;

afterEach(() => {
  trace.disable();
  console.warn = originalWarn;
  console.info = originalInfo;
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

  it("logs one fixed line with the count beside the span", () => {
    trace.setGlobalTracerProvider(new WebTracerProvider());
    const logged: unknown[][] = [];
    console.info = (...args: unknown[]) => {
      logged.push(args);
    };

    reportEnvironmentSaveNotices(3);

    expect(logged).toEqual([
      ["Save notice span recorded", { notice_count: 3 }],
    ]);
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
    const logged: unknown[][] = [];
    console.warn = (...args: unknown[]) => {
      logged.push(args);
    };

    expect(() => reportEnvironmentSaveNotices(1)).not.toThrow();
    expect(logged).toEqual([["Save notice span not recorded", "Error"]]);
  });
});
