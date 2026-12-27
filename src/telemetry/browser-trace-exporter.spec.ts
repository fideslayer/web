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
  // The route template keeps no query, origin, or identifier from the URL.
  expect(result[0].attributes).toEqual({
    "http.response.status_code": 503,
    "url.template": "/:id",
  });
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

test("automatic spans keep the method, route template, registry host, and exception text", () => {
  const result = spans("HTTP POST", {
    "http.request.method": "post",
    "url.full":
      "https://registry.example/api/v1/systems/10000000-0000-4000-8000-000000000001/reports?token=abc",
    "server.address": "registry.example",
  });
  expect(result[0].name).toBe("HTTP POST");
  expect(result[0].attributes).toEqual({
    "http.request.method": "POST",
    "url.template": "/api/v1/systems/:id/reports",
    "server.address": "registry.example",
  });
});

test("registry access codes survive, and unknown span names are replaced", () => {
  const result = spans("getRegistryAccess", {
    "registry.error_code": "no-workspace",
    "registry.token_cache": "miss",
    "registry.workspace_id": secret,
  });
  expect(result[0].name).toBe("getRegistryAccess");
  expect(result[0].attributes).toEqual({
    "registry.error_code": "no-workspace",
    "registry.token_cache": "miss",
  });
  expect(spans(`HTTP GET ${secret}`, {})[0].name).toBe("browser.request");
});

test("a sign-in failure span keeps only fixed and bounded values", () => {
  const correlationId = "10000000-0000-4000-8000-000000000001";
  const result = spans("sign_in_failed", {
    "auth.failure": "network_error",
    "correlation.id": correlationId,
    "http.route": "/api/v1/client-auth/diagnostics",
    "http.request.method": "POST",
    "http.response.status_code": 403,
    "url.full": secret,
  });
  expect(result[0].name).toBe("sign_in_failed");
  expect(result[0].attributes).toEqual({
    "auth.failure": "network_error",
    "correlation.id": correlationId,
    "http.route": "/api/v1/client-auth/diagnostics",
    "http.request.method": "POST",
    "http.response.status_code": 403,
  });
  expect(JSON.stringify(result)).not.toContain(secret);
  expect(
    spans("sign_in_failed", {
      "auth.failure": secret,
      "http.route": secret,
      "http.request.method": secret,
      "http.response.status_code": secret,
    })[0].attributes,
  ).toEqual({});
});
