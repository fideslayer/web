import { Select } from "@mantine/core";
import { useState } from "react";
import type { SystemMember, SystemMemberRole } from "../../systemAccessTypes";
import {
  useRemoveSystemMemberMutation,
  useSystemMembersQuery,
  useUpsertSystemMemberMutation,
} from "../../app/queries/systemMembers";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

const ROLE_OPTIONS: SystemMemberRole[] = ["owner", "manager", "viewer"];

interface SystemMembersManagerProps {
  systemId: string;
}

export function SystemMembersManager({ systemId }: SystemMembersManagerProps) {
  const { t } = useTranslation();
  const membersQuery = useSystemMembersQuery(systemId);
  const upsertMember = useUpsertSystemMemberMutation(systemId);
  const removeMemberMutation = useRemoveSystemMemberMutation(systemId);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<SystemMemberRole>("viewer");
  const [error, setError] = useState<string | null>(null);
  const members = membersQuery.data ?? [];
  const saving = upsertMember.isPending || removeMemberMutation.isPending;

  async function saveMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) {
      setError(t("wf.settings.environmentName"));
      return;
    }
    setError(null);
    try {
      await upsertMember.mutateAsync({ userId: nextUserId, role });
      setUserId("");
      setRole("viewer");
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  async function removeMember(member: SystemMember) {
    setError(null);
    try {
      await removeMemberMutation.mutateAsync(member.user_id);
    } catch (nextError) {
      setError(errorMessage(nextError));
    }
  }

  return (
    <section
      className="system-members-manager"
      aria-label={`${systemId} ${t("wf.settings.accessPolicy")}`}
    >
      <div className="system-members-heading">
        <div>
          <span className="summary-label">{t("wf.settings.accessPolicy")}</span>
          <strong>
            <HelpLabel help="Members are persisted through the System members API. They connect real users to owner, manager, or viewer roles for this System.">
              {t("wf.settings.accessPolicy")}
            </HelpLabel>
          </strong>
          <p className="muted">{t("wf.settings.accessPolicy")}</p>
        </div>
        <span className="access-chip">{t("wf.settings.accessPolicy")}</span>
      </div>
      {membersQuery.isLoading ? (
        <p className="muted">{t("wf.settings.defaultState")}</p>
      ) : null}
      {membersQuery.error || error ? (
        <p className="settings-error" role="alert">
          {error ?? errorMessage(membersQuery.error)}
        </p>
      ) : null}
      <div className="system-member-list">
        {members.map((member) => (
          <div className="system-member-row" key={member.user_id}>
            <span>{member.user_id}</span>
            <strong>{member.role}</strong>
            <span>
              <HelpLabel help="Remove revokes this persisted member role for the System, so future access checks stop granting its permissions.">
                {t("wf.settings.close")}
              </HelpLabel>
            </span>
            <button
              disabled={saving}
              type="button"
              onClick={() => void removeMember(member)}
            >
              {t("wf.settings.close")}
            </button>
          </div>
        ))}
        {!membersQuery.isLoading && members.length === 0 ? (
          <p className="muted">{t("wf.settings.noEnvironments")}</p>
        ) : null}
      </div>
      <div className="system-member-form">
        <label>
          <HelpLabel help="User ID identifies the person receiving access. Use the same identity value the Auth0 JWT maps into the product principal.">
            {t("wf.settings.environmentName")}
          </HelpLabel>
          <input
            aria-label={`${systemId} member user id`}
            placeholder={t("wf.settings.environmentName")}
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
          />
        </label>
        <label>
          <HelpLabel help="Role determines whether the member owns the System, manages runs/environments, or only views Reports. Permissions remain deny-by-default outside explicit grants.">
            {t("wf.settings.accessPolicy")}
          </HelpLabel>
          <Select
            aria-label={t("wf.settings.accessPolicy")}
            data={ROLE_OPTIONS}
            value={role}
            onChange={(value) => {
              if (isSystemMemberRole(value)) setRole(value);
            }}
          />
        </label>
        <HelpLabel help="Save member persists this user's role through the System members API, affecting future manage, run, and report access.">
          {t("wf.settings.close")}
        </HelpLabel>
        <button
          disabled={saving}
          type="button"
          onClick={() => void saveMember()}
        >
          {saving ? t("wf.settings.defaultState") : t("wf.settings.close")}
        </button>
      </div>
    </section>
  );
}

function isSystemMemberRole(value: string | null): value is SystemMemberRole {
  return ["owner", "manager", "viewer"].some((role) => role === value);
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "System members request failed.";
}
