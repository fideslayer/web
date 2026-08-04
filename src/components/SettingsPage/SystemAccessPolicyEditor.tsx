import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { roleGrants } from "../../systemAccessTypes";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

interface SystemAccessPolicyEditorProps {
  policy: SystemAccessPolicy;
  labelPrefix: string;
  onChange: (policy: SystemAccessPolicy) => void;
}

export function SystemAccessPolicyEditor({
  policy,
  labelPrefix,
  onChange,
}: SystemAccessPolicyEditorProps) {
  return (
    <fieldset className="environment-access-policy">
      <legend><HelpLabel help="Access policy is deny-by-default authorization for this System. It decides who can manage environments, trigger Runs, and view Reports.">Access policy</HelpLabel></legend>
      <p className="muted">Deny by default. Add system roles that may use this system.</p>
      <label>
        <HelpLabel help="Workspace boundary scopes the policy to the intended workspace so cross-workspace principals cannot act on the wrong System.">Workspace boundary</HelpLabel>
        <input
          aria-label={`${labelPrefix} workspace boundary`}
          value={policy.workspace_id}
          onChange={(event) => onChange({ ...policy, workspace_id: event.target.value })}
        />
      </label>
      <RoleList
        label="Manage environments"
        roles={rolesFor(policy, "manage_environments")}
        onChange={(roles) => onChange(withRoles(policy, [
          "edit_system",
          "manage_environments",
          "create_flow",
          "edit_flow",
        ], roles))}
      />
      <RoleList
        label="Trigger runs"
        roles={rolesFor(policy, "trigger_run")}
        onChange={(roles) => onChange(withRoles(policy, ["trigger_run"], roles))}
      />
      <RoleList
        label="View reports"
        roles={rolesFor(policy, "view_report")}
        onChange={(roles) => onChange(withRoles(policy, ["view_system", "view_report"], roles))}
      />
    </fieldset>
  );
}

function RoleList({ label, roles, onChange }: {
  label: string;
  roles: string[];
  onChange: (roles: string[]) => void;
}) {
  return (
    <label>
      <HelpLabel help="Roles listed here are allowed for this action. Leaving deny means no role receives this permission by default.">{label}</HelpLabel>
      <input
        aria-label={`${label} roles`}
        value={roles.join(", ")}
        onChange={(event) => onChange(parseRoles(event.target.value))}
      />
    </label>
  );
}

function parseRoles(value: string) {
  return value.split(",").map((role) => role.trim()).filter(Boolean);
}

function rolesFor(policy: SystemAccessPolicy, action: keyof SystemAccessPolicy["grants"]) {
  const roles = (policy.grants[action] ?? [])
    .map((grant) => grant.required.system_role)
    .filter((role): role is string => Boolean(role));
  return roles.length > 0 ? roles : ["deny"];
}

function withRoles(
  policy: SystemAccessPolicy,
  actions: (keyof SystemAccessPolicy["grants"])[],
  roles: string[],
) {
  const next = { ...policy, grants: { ...policy.grants } };
  for (const action of actions) {
    next.grants[action] = roleGrants(roles.filter((role) => role !== "deny"));
  }
  return next;
}
