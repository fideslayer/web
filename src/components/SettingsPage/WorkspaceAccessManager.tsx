import type { components } from "../../generated/auth-service";
import {
  useDeleteWorkspaceAccessGrantMutation,
  useReplaceWorkspaceAccessGrantMutation,
  useWorkspaceAccessGrantsQuery,
} from "../../app/queries/workspaceAccessGrants";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { useTranslation } from "../../i18n";
import { permissionLabel, WorkspaceAccessForm } from "./WorkspaceAccessForm";

type WorkspacePermission = components["schemas"]["WorkspacePermission"];

type WorkspaceAccessManagerProperties = {
  previewGrants?: components["schemas"]["WorkspaceAccessGrant"][];
};

export function WorkspaceAccessManager({
  previewGrants,
}: WorkspaceAccessManagerProperties) {
  const { t } = useTranslation();
  const { selectedWorkspaceId } = useWorkspaceContext();
  const grantsQuery = useWorkspaceAccessGrantsQuery(selectedWorkspaceId);
  const replaceGrant = useReplaceWorkspaceAccessGrantMutation(
    selectedWorkspaceId ?? "",
  );
  const deleteGrant = useDeleteWorkspaceAccessGrantMutation(
    selectedWorkspaceId ?? "",
  );

  if (!selectedWorkspaceId) {
    return <p className="muted">{t("ui.workspaceAccess.selectWorkspace")}</p>;
  }

  const saving = replaceGrant.isPending || deleteGrant.isPending;
  const grants = previewGrants ?? grantsQuery.data ?? [];
  const loadError = previewGrants ? null : grantsQuery.error;

  async function save(
    userId: string,
    permissions: WorkspacePermission[],
  ): Promise<void> {
    await replaceGrant.mutateAsync({ userId, permissions });
  }

  async function revoke(userId: string): Promise<void> {
    await deleteGrant.mutateAsync(userId);
  }

  return (
    <section
      aria-labelledby="workspace-access-title"
      className="workspace-access"
    >
      <div>
        <p className="eyebrow">{t("ui.workspaceAccess.eyebrow")}</p>
        <h3 id="workspace-access-title">{t("ui.workspaceAccess.title")}</h3>
        <p className="muted">{t("ui.workspaceAccess.description")}</p>
      </div>
      {!previewGrants && grantsQuery.isLoading ? (
        <p className="muted">{t("ui.workspaceAccess.loading")}</p>
      ) : null}
      {loadError ? (
        <p className="settings-error" role="alert">
          {t("ui.workspaceAccess.loadError")}
        </p>
      ) : null}
      <div className="workspace-access-list">
        {grants.map((grant) => (
          <div className="workspace-access-row" key={grant.user_id}>
            <strong>{grant.user_id}</strong>
            <span>
              {grant.permissions
                .map((permission) => permissionLabel(permission, t))
                .join(", ")}
            </span>
            <button
              disabled={saving}
              type="button"
              onClick={() => {
                void revoke(grant.user_id);
              }}
            >
              {t("ui.workspaceAccess.revoke")}
            </button>
          </div>
        ))}
        {!grantsQuery.isLoading && grants.length === 0 ? (
          <p className="muted">{t("ui.workspaceAccess.empty")}</p>
        ) : null}
      </div>
      <WorkspaceAccessForm disabled={saving} onSave={save} />
    </section>
  );
}
