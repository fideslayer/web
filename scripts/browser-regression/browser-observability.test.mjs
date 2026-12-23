import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const root = new URL("../..", import.meta.url);
const read = (path) => {
  // All paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFile(new URL(path, root), "utf8");
};

test("browser telemetry is initialized by the shared client provider", async () => {
  const [clientProviders, telemetry] = await Promise.all([
    read("src/next/ClientProviders.tsx"),
    read("src/observability/observability.ts"),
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
  const telemetry = await read("src/observability/observability.ts");

  assert.match(telemetry, /VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT/);
  assert.match(telemetry, /if \(!endpoint\)\s*return/);
  assert.match(telemetry, /SafeBrowserTraceExporter/);
});

test("the Next.js server proxies browser OTLP trace requests", async () => {
  const nextConfig = await read("next.config.mjs");

  assert.match(nextConfig, /source: "\/v1\/traces\/:path\*"/);
  assert.match(nextConfig, /otel-collector:4318/);
  assert.match(
    nextConfig,
    /destination: `\$\{otlpOrigin\}\/v1\/traces\/:path\*`/,
  );
});

test("the browser telemetry configuration is documented", async () => {
  const environmentExample = await read(".env.example");

  assert.match(environmentExample, /VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT/);
});

test("supported SDK observer is under CopilotKit and export is redacted", async () => {
  const [copilotRuntime, observer, exporter] = await Promise.all([
    read("src/agent/CopilotRuntime.tsx"),
    read("src/agent/AgentBrowserObservability.tsx"),
    read("src/telemetry/browser-trace-exporter.ts"),
  ]);
  assert.match(
    copilotRuntime,
    /<CopilotKit[\s\S]*<AgentBrowserObservability \/>[\s\S]*<\/CopilotKit>/,
  );
  assert.match(observer, /useAgent\(\{ agentId: "default" \}\)/);
  assert.match(exporter, /redactBrowserSpans\(spans\)/);
});

test("Next preserves runtime and OTLP proxies in development and preview", async () => {
  const config = await read("next.config.mjs");
  assert.match(config, /source: "\/v1\/traces\/:path\*"/);
  assert.match(config, /source: "\/api\/copilotkit\/:path\*"/);
});
