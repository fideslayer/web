export type AgentRuntimeFetch = typeof fetch;

export function agentRuntimeHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function probeAgentRuntime({
  fetchImpl = fetch,
  runtimeUrl,
  signal,
  token,
}: {
  fetchImpl?: AgentRuntimeFetch;
  runtimeUrl: string;
  signal: AbortSignal;
  token: string | null;
}): Promise<boolean> {
  if (!token) return false;

  try {
    const response = await fetchImpl(runtimeUrl, {
      body: JSON.stringify({ method: "info" }),
      headers: {
        "content-type": "application/json",
        ...agentRuntimeHeaders(token),
      },
      method: "POST",
      signal,
    });

    return response.ok;
  } catch {
    return false;
  }
}
