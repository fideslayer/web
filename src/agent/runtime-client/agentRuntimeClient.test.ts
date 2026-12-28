import { describe, expect, it, vi } from "vitest";
import { agentRuntimeHeaders, probeAgentRuntime } from "./agentRuntimeClient";

describe("agent runtime client", () => {
  it("builds the runtime authorization header", () => {
    expect(agentRuntimeHeaders("token-123")).toEqual({
      Authorization: "Bearer token-123",
    });
  });

  it("probes the runtime with the token and info request", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 200 }));
    const signal = new AbortController().signal;

    await expect(
      probeAgentRuntime({
        fetchImpl,
        runtimeUrl: "/api/copilotkit",
        signal,
        token: "token-123",
      }),
    ).resolves.toBe(true);

    expect(fetchImpl).toHaveBeenCalledWith("/api/copilotkit", {
      body: JSON.stringify({ method: "info" }),
      headers: {
        Authorization: "Bearer token-123",
        "content-type": "application/json",
      },
      method: "POST",
      signal,
    });
  });

  it("returns false for missing tokens, failed responses, and fetch errors", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new Error("network unavailable"));
    const signal = new AbortController().signal;

    await expect(
      probeAgentRuntime({
        fetchImpl,
        runtimeUrl: "/api/copilotkit",
        signal,
        token: null,
      }),
    ).resolves.toBe(false);
    await expect(
      probeAgentRuntime({
        fetchImpl,
        runtimeUrl: "/api/copilotkit",
        signal,
        token: "token-123",
      }),
    ).resolves.toBe(false);
    await expect(
      probeAgentRuntime({
        fetchImpl,
        runtimeUrl: "/api/copilotkit",
        signal,
        token: "token-123",
      }),
    ).resolves.toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
