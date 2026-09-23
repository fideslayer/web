import { z } from "zod";
import { pluginHomes } from "spatial-plugin-grid";

const timeZoneSchema = z
  .string()
  .min(1)
  .max(100)
  .refine((timeZone) => {
    if (/^[+-]/u.test(timeZone)) return false;
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  });
const blockBase = {
  id: z
    .string()
    .min(1)
    .max(100)
    .refine(
      (id) =>
        id.trim() === id &&
        id.length > 0 &&
        !Object.hasOwn(Object.prototype, id),
    ),
  home: z.enum(pluginHomes),
};
const clockBlockSchema = z
  .object({
    ...blockBase,
    type: z.literal("clock"),
    timeZone: timeZoneSchema.optional(),
  })
  .strict();
const workspaceSystemsBlockSchema = z
  .object({ ...blockBase, type: z.literal("workspace-systems") })
  .strict();
const quickActionsBlockSchema = z
  .object({ ...blockBase, type: z.literal("quick-actions") })
  .strict();
const blockSchema = z.discriminatedUnion("type", [
  clockBlockSchema,
  workspaceSystemsBlockSchema,
  quickActionsBlockSchema,
]);
const dashboardSchema = z
  .object({
    version: z.literal(1),
    blocks: z.array(blockSchema).max(pluginHomes.length),
  })
  .strict()
  .refine(
    ({ blocks }) =>
      new Set(blocks.map(({ id }) => id)).size === blocks.length &&
      new Set(blocks.map(({ home }) => home)).size === blocks.length,
  );
// Parse only this projection. Never replace agent.state: writeApproval and other
// checkpoint siblings are owned by their respective runtime integrations.
const publicStateSchema = z.object({ dashboard: dashboardSchema.optional() });
export type DashboardBlock = z.infer<typeof blockSchema>;
export type ClockDashboardBlock = z.infer<typeof clockBlockSchema>;
export type WorkspaceSystemsDashboardBlock = z.infer<
  typeof workspaceSystemsBlockSchema
>;
export type QuickActionsDashboardBlock = z.infer<
  typeof quickActionsBlockSchema
>;
export function readDashboard(state: unknown): DashboardBlock[] {
  const parsed = publicStateSchema.safeParse(state);
  return parsed.success ? (parsed.data.dashboard?.blocks ?? []) : [];
}
