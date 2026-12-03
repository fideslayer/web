import { z } from "zod";
import { translate } from "../i18n";

export const writeApprovalSchema = z.object({
  id: z.string().min(1),
  reason: z.literal("write_approval"),
  metadata: z.object({
    actionRequests: z
      .array(
        z.object({
          name: z.string().min(1),
          args: z.record(z.unknown()),
          description: z.string().optional(),
        }),
      )
      .min(1),
  }),
});
export type WriteApproval = z.infer<typeof writeApprovalSchema>;
export type WriteDecision =
  { type: "approve"; alwaysApprove?: true } | { type: "reject" };

export const writeGrantsSchema = z.object({
  alwaysApprovedTools: z.array(z.string()),
});

export async function fetchWriteGrants(
  runtimeUrl: string,
  threadId: string,
  headers: Record<string, string>,
  method: "GET" | "DELETE",
  signal?: AbortSignal,
) {
  // Preserve the runtime prefix: Next proxies /api/copilotkit/:path*.
  const url = new URL(
    `threads/${encodeURIComponent(threadId)}/write-approvals`,
    new URL(`${runtimeUrl.replace(/\/$/, "")}/`, window.location.href),
  );
  const response = await fetch(url, { method, headers, signal });
  // An authorized fresh thread does not exist until its first run.
  if (method === "GET" && response.status === 404)
    return { alwaysApprovedTools: [] };
  if (!response.ok)
    throw new Error(translate("agent.writeApproval.errorUpdate"));
  return writeGrantsSchema.parse(await response.json());
}
