import { SpanStatusCode } from "@opentelemetry/api";
import {
  WebTracerProvider,
  type ReadableSpan,
} from "@opentelemetry/sdk-trace-web";
import { expect, test } from "vitest";
import { redactBrowserSpans } from "./browser-trace-exporter";

const secret = "secret-token alice@example.test private response";
function spans(name: string, attributes: Record<string, string | number>) {
  const captured: ReadableSpan[] = [];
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
  const span = provider.getTracer("test").startSpan(name, { attributes });
  span.addEvent(secret, { "exception.message": secret });
  span.recordException(new TypeError(secret));
  span.setStatus({ code: SpanStatusCode.ERROR, message: secret });
  span.end();
  return redactBrowserSpans(captured);
}

test("automatic HTTP/DOM spans export no URL query, path names, exceptions, or payloads", () => {
  const result = spans(`HTTP GET /${secret}`, {
    "http.url": `https://example.test/${secret}?token=${secret}`,
    "url.full": secret,
    "http.status_code": 503,
    "exception.message": secret,
  });
  expect(result[0].name).toBe("browser.request");
  expect(result[0].attributes).toEqual({ "http.response.status_code": 503 });
  expect(result[0].spanContext().traceId).toMatch(/^[0-9a-f]{32}$/);
  expect(JSON.stringify(result)).not.toContain(secret);
});

test("agent spans retain only opaque UUIDs and finite nonnegative counts and durations", () => {
  const runId = "10000000-0000-4000-8000-000000000001";
  const result = spans("agent.browser.completed", {
    runId,
    threadId: secret,
    message_count: 2,
    duration_ms: Infinity,
    expected_count: -1,
    response: secret,
  });
  expect(result[0].attributes).toEqual({ runId, message_count: 2 });
  expect(JSON.stringify(result)).not.toContain(secret);
});

test("replacement receipts export only validated prior UUID and count metadata", () => {
  const previousThreadId = "10000000-0000-4000-8000-000000000001";
  const result = spans("agent.browser.history_replaced", {
    previousThreadId,
    previous_count: 1,
    message_count: 0,
    account: secret,
  });
  expect(result[0].name).toBe("agent.browser.history_replaced");
  expect(result[0].attributes).toEqual({
    previousThreadId,
    previous_count: 1,
    message_count: 0,
  });
  expect(JSON.stringify(result)).not.toContain(secret);
  expect(
    spans("agent.browser.history_replaced", {
      previousThreadId: secret,
      previous_count: -1,
    })[0].attributes,
  ).toEqual({});
});

test("the list-failure span keeps its name, route template and exception type only", () => {
  const result = spans("system.repositories.list_failed", {
    "http.request.method": "GET",
    "url.template": "/systems/{system_id}/github-repositories",
    "http.response.status_code": 500,
    "url.full": secret,
  });
  expect(result[0].name).toBe("system.repositories.list_failed");
  expect(result[0].attributes).toEqual({
    "http.request.method": "GET",
    "url.template": "/systems/{system_id}/github-repositories",
    "http.response.status_code": 500,
  });
  expect(
    result[0].events.map((event) => [event.name, event.attributes]),
  ).toEqual([["exception", { "exception.type": "TypeError" }]]);
  expect(JSON.stringify(result)).not.toContain(secret);
  expect(
    spans("system.repositories.list_failed", {
      "http.request.method": "PROPFIND",
      "url.template": `/systems/{system_id}/github-repositories?token=${secret}`,
    })[0].attributes,
  ).toEqual({});
});
