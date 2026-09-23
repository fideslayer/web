import { z } from "zod";
import {
  dashboardPresentationSchema,
  type DashboardPresentation,
} from "./dashboard-state";
const responseSchema = z
  .object({ dashboardPresentation: dashboardPresentationSchema })
  .strict();
const receiptSchema = responseSchema
  .extend({ acknowledgedPresentationId: z.string().min(1) })
  .strict();
function endpoint(runtimeUrl: string, threadId: string, operation = ""): URL {
  return new URL(
    `threads/${encodeURIComponent(threadId)}/dashboard-presentation${operation}`,
    new URL(`${runtimeUrl.replace(/\/$/u, "")}/`, window.location.href),
  );
}
async function request(
  url: URL,
  headers: Record<string, string>,
  body?: object,
  signal?: AbortSignal,
): Promise<unknown> {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      ...headers,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal,
  });
  if (!response.ok) throw new Error("Presentation request failed");
  return response.json();
}
export async function dismissDashboardPresentation(
  runtimeUrl: string,
  threadId: string,
  presentationId: string,
  headers: Record<string, string>,
  signal?: AbortSignal,
): Promise<DashboardPresentation> {
  const receipt = receiptSchema.parse(
    await request(
      endpoint(runtimeUrl, threadId, "/dismiss"),
      headers,
      { presentationId },
      signal,
    ),
  );
  if (receipt.acknowledgedPresentationId !== presentationId)
    throw new Error("Presentation receipt mismatch");
  return receipt.dashboardPresentation;
}
export async function fetchDashboardPresentation(
  runtimeUrl: string,
  threadId: string,
  headers: Record<string, string>,
  signal?: AbortSignal,
): Promise<DashboardPresentation> {
  return responseSchema.parse(
    await request(endpoint(runtimeUrl, threadId), headers, undefined, signal),
  ).dashboardPresentation;
}
export async function showDashboardPresentation(
  runtimeUrl: string,
  threadId: string,
  workspaceId: string,
  headers: Record<string, string>,
  signal?: AbortSignal,
): Promise<DashboardPresentation> {
  return responseSchema.parse(
    await request(
      endpoint(runtimeUrl, threadId, "/show"),
      headers,
      { workspaceId },
      signal,
    ),
  ).dashboardPresentation;
}
