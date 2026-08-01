import { useEffect, useState } from "react";

import { api } from "../../api";
import type { SystemMember, SystemMemberRole } from "../../systemAccessTypes";

const ROLE_OPTIONS: SystemMemberRole[] = ["owner", "manager", "viewer"];
const AUTH_TOKEN_STORAGE_KEY = "fideslayer.authToken";

interface SystemMembersManagerProps {
  authToken?: string;
  systemId: string;
}

export function SystemMembersManager({
  authToken = storedAuthToken(),
  systemId,
}: SystemMembersManagerProps) {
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
    api.listSystemMembers(systemId, authToken)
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
  }, [authToken, systemId]);

  async function saveMember() {
    const nextUserId = userId.trim();
    if (!nextUserId) {
      setError("Enter a user ID before saving access.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await api.upsertSystemMember(systemId, nextUserId, role, authToken);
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
      const nextMembers = await api.removeSystemMember(systemId, member.user_id, authToken);
      setMembers(sortMembers(nextMembers));
    } catch (nextError) {
      setError(errorMessage(nextError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="system-members-manager" aria-label={`${systemId} members`}>
      <div className="system-members-heading">
        <div>
          <span className="summary-label">Persisted access</span>
          <strong>Manage members</strong>
          <p className="muted">Owner, manager, and viewer roles are saved through the System members API.</p>
        </div>
        <span className="access-chip">JWT required</span>
      </div>
      {loading ? <p className="muted">Loading members…</p> : null}
      {error ? <p className="settings-error" role="alert">{error}</p> : null}
      <div className="system-member-list">
        {members.map((member) => (
          <div className="system-member-row" key={member.user_id}>
            <span>{member.user_id}</span>
            <strong>{member.role}</strong>
            <button disabled={saving} type="button" onClick={() => removeMember(member)}>Remove</button>
          </div>
        ))}
        {!loading && members.length === 0 ? <p className="muted">No saved members yet. Add yourself as owner first.</p> : null}
      </div>
      <div className="system-member-form">
        <label>
          User ID
          <input
            aria-label={`${systemId} member user id`}
            placeholder="teammate@example.com"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
          />
        </label>
        <label>
          Role
          <select value={role} onChange={(event) => setRole(event.target.value as SystemMemberRole)}>
            {ROLE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <button disabled={saving} type="button" onClick={saveMember}>{saving ? "Saving…" : "Save member"}</button>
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

function storedAuthToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ?? "";
}
