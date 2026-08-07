import { useEffect, useState } from "react";
import { Select } from "@mantine/core";

import { api } from "../../api";
import type { SystemMember, SystemMemberRole } from "../../systemAccessTypes";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

const ROLE_OPTIONS: SystemMemberRole[] = ["owner", "manager", "viewer"];

interface SystemMembersManagerProps {
  systemId: string;
}

export function SystemMembersManager({ systemId }: SystemMembersManagerProps) {
  const { t } = useTranslation();
  const [members, setMembers] = useState<SystemMember[]>([]);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<SystemMemberRole>("viewer");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.listSystemMembers(systemId)
      .then((nextMembers) => {
        if (!cancelled) setMembers(sortMembers(nextMembers));
      })
      .catch((nextError: unknown) => {
        if (!cancelled) setError(errorMessage(nextError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [systemId]);

  async function saveMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) {
      setError(t("wf.settings.environmentName"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await api.upsertSystemMember(systemId, nextUserId, role);
      setMembers((current) => sortMembers([...current.filter((member) => member.user_id !== saved.user_id), saved]));
      setUserId("");
      setRole("viewer");
    } catch (nextError) {
      setError(errorMessage(nextError));
    } finally {
      setSaving(false);
    }
  }

  async function removeMember(member: SystemMember) {
    setSaving(true);
    setError(null);
    try {
      const nextMembers = await api.removeSystemMember(systemId, member.user_id);
      setMembers(sortMembers(nextMembers));
    } catch (nextError) {
      setError(errorMessage(nextError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="system-members-manager" aria-label={`${systemId} ${t("wf.settings.accessPolicy")}`}>
      <div className="system-members-heading">
        <div>
          <span className="summary-label">{t("wf.settings.accessPolicy")}</span>
          <strong><HelpLabel help="Members are persisted through the System members API. They connect real users to owner, manager, or viewer roles for this System.">{t("wf.settings.accessPolicy")}</HelpLabel></strong>
          <p className="muted">{t("wf.settings.accessPolicy")}</p>
        </div>
        <span className="access-chip">{t("wf.settings.accessPolicy")}</span>
      </div>
      {loading ? <p className="muted">{t("wf.settings.defaultState")}</p> : null}
      {error ? <p className="settings-error" role="alert">{error}</p> : null}
      <div className="system-member-list">
        {members.map((member) => (
          <div className="system-member-row" key={member.user_id}>
            <span>{member.user_id}</span>
            <strong>{member.role}</strong>
            <span><HelpLabel help="Remove revokes this persisted member role for the System, so future access checks stop granting its permissions.">{t("wf.settings.close")}</HelpLabel></span>
            <button disabled={saving} type="button" onClick={() => removeMember(member)}>{t("wf.settings.close")}</button>
          </div>
        ))}
        {!loading && members.length === 0 ? <p className="muted">{t("wf.settings.noEnvironments")}</p> : null}
      </div>
      <div className="system-member-form">
        <label>
          <HelpLabel help="User ID identifies the person receiving access. Use the same identity value the Auth0 JWT maps into the product principal.">{t("wf.settings.environmentName")}</HelpLabel>
          <input
            aria-label={`${systemId} member user id`}
            placeholder={t("wf.settings.environmentName")}
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
          />
        </label>
        <label>
          <HelpLabel help="Role determines whether the member owns the System, manages runs/environments, or only views Reports. Permissions remain deny-by-default outside explicit grants.">{t("wf.settings.accessPolicy")}</HelpLabel>
          <Select
            aria-label={t("wf.settings.accessPolicy")}
            data={ROLE_OPTIONS}
            value={role}
            onChange={(value) => { if (value) setRole(value as SystemMemberRole); }}
          />
        </label>
        <HelpLabel help="Save member persists this user's role through the System members API, affecting future manage, run, and report access.">{t("wf.settings.close")}</HelpLabel>
        <button disabled={saving} type="button" onClick={saveMember}>{saving ? t("wf.settings.defaultState") : t("wf.settings.close")}</button>
      </div>
    </section>
  );
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "System members request failed.";
}

function sortMembers(members: SystemMember[]) {
  return [...members].sort((left, right) => left.user_id.localeCompare(right.user_id));
}
