import { SpanStatusCode, trace } from "@opentelemetry/api";
import type { NextApiRequest, NextApiResponse } from "next";
import {
  readRuntimeClientConfig,
  runtimeConfigScript,
  sendRuntimeScript,
} from "../../src/runtime/runtime-config";

/** Serves /config.js so one image takes its public settings from container env. */
export default function runtimeConfig(
  _: NextApiRequest,
  response: NextApiResponse,
) {
  const span = trace
    .getTracer("fideslayer-runtime-config")
    .startSpan("runtime.config.serve");
  try {
    sendRuntimeScript(
      response,
      runtimeConfigScript(readRuntimeClientConfig(process.env)),
    );
  } catch (error) {
    span.recordException(error instanceof Error ? error : String(error));
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    span.end();
  }
}
