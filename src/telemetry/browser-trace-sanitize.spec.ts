import {
  WebTracerProvider,
  type ReadableSpan,
} from "@opentelemetry/sdk-trace-web";
import { expect, test } from "vitest";
import { redactBrowserSpans } from "./browser-trace-exporter";

const secret = "secret-token alice@example.test private response";

test("exception events keep a shortened text with URLs and bearer tokens removed", () => {
  const provider = new WebTracerProvider({
    spanProcessors: [
      {
        onStart() {},
        onEnd(span) {
          captured.push(span);
        },
        async shutdown() {},
        async forceFlush() {},
      },
    ],
  });
  const captured: ReadableSpan[] = [];
  const span = provider.getTracer("test").startSpan("HTTP GET");
  span.addEvent("exception", {
    "exception.type": "TypeError",
    "exception.message": `Bearer ${secret} failed at https://registry.example/x?y=1 ${"z".repeat(300)}`,
    "exception.stacktrace": secret,
  });
  span.end();
  const [exported] = redactBrowserSpans(captured);
  expect(exported.events).toHaveLength(1);
  const attributes = exported.events[0].attributes ?? {};
  expect(attributes["exception.type"]).toBe("TypeError");
  const message = String(attributes["exception.message"]);
  expect(message.startsWith("Bearer [redacted] ")).toBe(true);
  expect(message).toContain("[url]");
  expect(message).not.toContain("https://");
  expect(String(attributes["exception.message"]).length).toBeLessThanOrEqual(
    200,
  );
  expect(JSON.stringify(exported)).not.toContain("secret-token");
  expect(JSON.stringify(exported)).not.toContain("exception.stacktrace");
});
