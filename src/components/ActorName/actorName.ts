export type ActorVia = "person" | "agent";

/** Builds the actor text: the person name first, then "· via agent" when an agent acted. */
export function formatActorName(
  name: string | null | undefined,
  via: ActorVia | null | undefined,
  viaAgentLabel: string,
): string | null {
  if (!name) return null;
  return via === "agent" ? `${name} · ${viaAgentLabel}` : name;
}
