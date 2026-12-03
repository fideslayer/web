import { Select } from "@mantine/core";
import type { SystemMember, SystemMemberRole } from "../../systemAccessTypes";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

const ROLE_OPTIONS: SystemMemberRole[] = ["owner", "manager", "viewer"];

type SystemMembersReadyProps = {
  error: string | null;
  members: SystemMember[];
  role: SystemMemberRole;
  saving: boolean;
  systemId: string;
  userId: string;
  onRemove: (member: SystemMember) => void;
  onRoleChange: (role: SystemMemberRole) => void;
  onSave: () => void;
  onUserIdChange: (userId: string) => void;
};

export function SystemMembersReady({
  error,
  members,
  role,
  saving,
  systemId,
  userId,
  onRemove,
  onRoleChange,
  onSave,
  onUserIdChange,
}: SystemMembersReadyProps) {
  const { t } = useTranslation();

  return (
    <>
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="system-member-list">
        {members.map((member) => (
          <div className="system-member-row" key={member.user_id}>
            <span>{member.user_id}</span>
            <strong>{member.role}</strong>
            <span>
              <HelpLabel help={t("ui.members.help.remove")}>
                {t("wf.settings.close")}
              </HelpLabel>
            </span>
            <button
              disabled={saving}
              type="button"
              onClick={() => onRemove(member)}
            >
              {t("wf.settings.close")}
            </button>
          </div>
        ))}
        {members.length === 0 ? (
          <p className="muted">{t("wf.settings.noEnvironments")}</p>
        ) : null}
      </div>
      <div className="system-member-form">
        <label>
          <HelpLabel help={t("ui.members.help.userId")}>
            {t("wf.settings.environmentName")}
          </HelpLabel>
          <input
            aria-label={t("ui.members.userIdAria", { system: systemId })}
            placeholder={t("wf.settings.environmentName")}
            value={userId}
            onChange={(event) => onUserIdChange(event.target.value)}
          />
        </label>
        <label>
          <HelpLabel help={t("ui.members.help.role")}>
            {t("wf.settings.accessPolicy")}
          </HelpLabel>
          <Select
            aria-label={t("wf.settings.accessPolicy")}
            data={ROLE_OPTIONS}
            value={role}
            onChange={(value) => {
              if (isSystemMemberRole(value)) onRoleChange(value);
            }}
          />
        </label>
        <HelpLabel help={t("ui.members.help.save")}>
          {t("wf.settings.close")}
        </HelpLabel>
        <button disabled={saving} type="button" onClick={onSave}>
          {saving ? t("wf.settings.defaultState") : t("wf.settings.close")}
        </button>
      </div>
    </>
  );
}

function isSystemMemberRole(value: string | null): value is SystemMemberRole {
  return ["owner", "manager", "viewer"].some((role) => role === value);
}
