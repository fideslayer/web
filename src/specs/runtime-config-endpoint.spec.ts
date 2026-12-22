import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";
import runtimeConfig from "../../pages/api/runtime-config.next";

function render(): string {
  let body = "";
  const response = {
    setHeader: vi.fn(),
    status: () => ({ send: (text: string) => void (body = text) }),
  };
  runtimeConfig({} as NextApiRequest, response as unknown as NextApiResponse);
  return body;
}

describe("runtime-config endpoint", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prefers the public origin", () => {
    vi.stubEnv("AUTH_SERVICE_PUBLIC_ORIGIN", "https://public.example");
    vi.stubEnv("AUTH_SERVICE_ORIGIN", "https://internal.example");
    expect(render()).toContain('"https://public.example"');
  });

  it("falls back to AUTH_SERVICE_ORIGIN when it is https", () => {
    vi.stubEnv("AUTH_SERVICE_PUBLIC_ORIGIN", "");
    vi.stubEnv("AUTH_SERVICE_ORIGIN", "https://auth.example");
    expect(render()).toContain('"https://auth.example"');
  });

  it("serves an empty origin when the fallback is not https", () => {
    vi.stubEnv("AUTH_SERVICE_PUBLIC_ORIGIN", "");
    vi.stubEnv("AUTH_SERVICE_ORIGIN", "http://auth-service:8788");
    expect(render()).toContain('= "";');
  });
});
