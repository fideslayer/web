export interface Flow {
  id: string;
  name: string;
  target_url: string;
  goal: string;
  auth_hint?: string | null;
  success_hint?: string | null;
  created_at: string;
}

export interface Run {
  id: string;
  flow_id: string;
  status: "running" | "done" | "blocked" | "stopped" | "failed";
  confidence: number | null;
  report: string | null;
  blocked_bucket: string | null;
  review_decision: "pass" | "exception" | null;
  review_note: string | null;
  created_at: string;
  finished_at: string | null;
  reviewed_at: string | null;
}

export interface Evidence {
  run: Run;
  files: string[];
  screenshots: string[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
  return body as T;
}

export const api = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) =>
    request<Flow>("/api/flows", { method: "POST", body: JSON.stringify(flow) }),
  listFlows: () => request<Flow[]>("/api/flows"),
  startRun: (flow_id: string) =>
    request<Run>("/api/runs", { method: "POST", body: JSON.stringify({ flow_id }) }),
  listRuns: () => request<Run[]>("/api/runs"),
  getEvidence: (runId: string) => request<Evidence>(`/api/runs/${runId}/evidence`),
  stopRun: (runId: string) =>
    request<{ stopping: boolean }>(`/api/runs/${runId}/stop`, { method: "POST" }),
  review: (runId: string, decision: "pass" | "exception", note: string) =>
    request<Run>(`/api/runs/${runId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, note: note || null }),
    }),
};
