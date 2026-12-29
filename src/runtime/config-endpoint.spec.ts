import type { NextApiRequest, NextApiResponse } from "next";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import configEndpoint from "../../pages/api/config.next";

function render() {
  const headers: Record<string, string> = {};
  let status = 0;
  let body = "";
  const response = {
    setHeader: (name: string, value: string) => void (headers[name] = value),
    status: (code: number) => {
      status = code;
      return { send: (text: string) => void (body = text) };
    },
  };
  configEndpoint({} as NextApiRequest, response as unknown as NextApiResponse);
  return { headers, status, body };
}

describe("config.js endpoint", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("serves a no-store text/javascript response", () => {
    const { headers, status } = render();
    expect(status).toBe(200);
    expect(headers["Cache-Control"]).toBe("no-store");
    expect(headers["Content-Type"]).toBe("text/javascript; charset=utf-8");
  });

  it("serves allowlisted settings and no other names", () => {
    vi.stubEnv("VITE_API_ORIGIN", "http://api:8787");
    vi.stubEnv("DATABASE_URL", "postgres://secret");
    vi.stubEnv("VITE_DEV_AUTH_BYPASS", "true");
    vi.stubEnv("VITE_SCREENSHOT_MODE", "true");
    const { body } = render();
    expect(body).toContain('"VITE_API_ORIGIN":"http://api:8787"');
    expect(body).not.toContain("DATABASE_URL");
    expect(body).not.toContain("VITE_DEV_AUTH_BYPASS");
    expect(body).not.toContain("VITE_SCREENSHOT_MODE");
  });

  it("records an error span and rethrows when the response fails", () => {
    const span = {
      recordException: vi.fn(),
      setStatus: vi.fn(),
      end: vi.fn(),
    };
    vi.spyOn(trace, "getTracer").mockReturnValue({
      startSpan: () => span,
    } as unknown as ReturnType<typeof trace.getTracer>);
    const failing = {
      setHeader: () => {
        throw new Error("header failed");
      },
      status: () => ({ send: () => undefined }),
    };
    expect(() =>
      configEndpoint(
        {} as NextApiRequest,
        failing as unknown as NextApiResponse,
      ),
    ).toThrow("header failed");
    expect(span.recordException).toHaveBeenCalledOnce();
    expect(span.setStatus).toHaveBeenCalledWith({
      code: SpanStatusCode.ERROR,
    });
    expect(span.end).toHaveBeenCalledOnce();
  });
});
