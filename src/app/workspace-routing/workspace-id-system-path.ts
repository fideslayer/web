export function workspaceIdSystemPath(
  workspaceId: string,
  systemId: string,
  suffix = "",
): string {
  const base = `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}`;

  return suffix ? `${base}/${suffix}` : base;
}
