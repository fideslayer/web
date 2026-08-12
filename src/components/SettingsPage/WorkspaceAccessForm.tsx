import { useState } from "react";
import type { components } from "../../generated/auth-service";
import { useTranslation } from "../../i18n";

type WorkspacePermission = components["schemas"]["WorkspacePermission"];

type WorkspaceAccessFormProperties = {
  disabled: boolean;
  onSave: (userId: string, permissions: WorkspacePermission[]) => Promise<void>;
};

type PermissionOption = {
  value: WorkspacePermission;
  labelKey:
    | "ui.workspaceAccess.view"
    | "ui.workspaceAccess.edit"
    | "ui.workspaceAccess.manage";
  detailKey:
    | "ui.workspaceAccess.viewDetail"
    | "ui.workspaceAccess.editDetail"
    | "ui.workspaceAccess.manageDetail";
};

const PERMISSIONS: PermissionOption[] = [
  {
    value: "view",
    labelKey: "ui.workspaceAccess.view",
    detailKey: "ui.workspaceAccess.viewDetail",
  },
  {
    value: "edit",
    labelKey: "ui.workspaceAccess.edit",
    detailKey: "ui.workspaceAccess.editDetail",
  },
  {
    value: "manage_access",
    labelKey: "ui.workspaceAccess.manage",
    detailKey: "ui.workspaceAccess.manageDetail",
  },
];

export function WorkspaceAccessForm({
  disabled,
  onSave,
}: WorkspaceAccessFormProperties) {
  const { t } = useTranslation();
  const [userId, setUserId] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<
    WorkspacePermission[]
  >(["view"]);
  const [error, setError] = useState<string | null>(null);

  function toggle(permission: WorkspacePermission) {
    setSelectedPermissions((current) =>
      current.includes(permission)
        ? current.filter((entry) => entry !== permission)
        : [...current, permission],
    );
  }

  async function save(): Promise<void> {
    const nextUserId = userId.trim();
    if (nextUserId.length === 0) {
      setError(t("ui.workspaceAccess.enterUser"));
      return;
    }
    if (selectedPermissions.length === 0) {
      setError(t("ui.workspaceAccess.selectPermission"));
      return;
    }
    setError(null);
    try {
      await onSave(nextUserId, selectedPermissions);
      setUserId("");
      setSelectedPermissions(["view"]);
    } catch (error_) {
      setError(
        error_ instanceof Error
          ? error_.message
          : t("ui.workspaceAccess.requestFailed"),
      );
    }
  }

  return (
    <div className="workspace-access-form">
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      <label>
        {t("ui.workspaceAccess.userId")}
        <input
          aria-label={t("ui.workspaceAccess.userIdAria")}
          placeholder={t("ui.workspaceAccess.userIdPlaceholder")}
          value={userId}
          onChange={(event) => {
            setUserId(event.target.value);
          }}
        />
      </label>
      <fieldset>
        <legend>{t("ui.workspaceAccess.permissions")}</legend>
        {PERMISSIONS.map((permission) => (
          <label key={permission.value} className="workspace-permission">
            <input
              checked={selectedPermissions.includes(permission.value)}
              type="checkbox"
              onChange={() => {
                toggle(permission.value);
              }}
            />
            <span>
              <strong>{t(permission.labelKey)}</strong>
              <small>{t(permission.detailKey)}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <button disabled={disabled} type="button" onClick={() => void save()}>
        {disabled
          ? t("ui.workspaceAccess.saving")
          : t("ui.workspaceAccess.save")}
      </button>
    </div>
  );
}

export function permissionLabel(
  permission: WorkspacePermission,
  translate: ReturnType<typeof useTranslation>["t"],
): string {
  const option = PERMISSIONS.find((entry) => entry.value === permission);
  return option ? translate(option.labelKey) : permission;
}
