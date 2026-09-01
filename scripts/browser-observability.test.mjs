import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const root = new URL("..", import.meta.url);
const read = (path) => {
  // All paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFile(new URL(path, root), "utf8");
};

test("browser telemetry is initialized by the shared client provider", async () => {
  const [clientProviders, telemetry] = await Promise.all([
    read("src/next/ClientProviders.tsx"),
    read("src/observability.ts"),
  ]);

  assert.match(clientProviders, /initializeBrowserTelemetry\(\);/);
  assert.match(telemetry, /WebTracerProvider/);
  assert.match(telemetry, /DocumentLoadInstrumentation/);
  assert.match(telemetry, /FetchInstrumentation/);
  assert.match(telemetry, /XMLHttpRequestInstrumentation/);
  assert.match(telemetry, /ignoreUrls: \["\/v1\/traces"\]/);
  assert.match(telemetry, /registerInstrumentations/);
});

test("telemetry exports only when an OTLP endpoint is configured", async () => {
  const telemetry = await read("src/observability.ts");

  assert.match(telemetry, /VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT/);
  assert.match(telemetry, /if \(!endpoint\)\s*return/);
  assert.match(telemetry, /OTLPTraceExporter/);
});

test("the production web server proxies browser OTLP trace requests", async () => {
  const nginx = await read("nginx.conf.template");

  assert.match(nginx, /location = \/v1\/traces/);
  assert.match(nginx, /otel-collector:4318/);
  assert.match(nginx, /proxy_pass \$otel_collector\/v1\/traces/);
});

test("the browser telemetry configuration is documented", async () => {
  const environmentExample = await read(".env.example");

  assert.match(environmentExample, /VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT/);
});
