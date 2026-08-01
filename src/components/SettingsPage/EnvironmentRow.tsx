import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy, roleGrants } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { extractFirstUrl } from "./environmentSettingsHelpers";

interface EnvironmentRowProps {
  environment: EnvironmentPromptDraft;
  index: number;
  isSelected: boolean;
  removeDisabled: boolean;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function EnvironmentRow({
  environment,
  index,
  isSelected,
  removeDisabled,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentRowProps) {
  const policy = environment.accessPolicy ?? defaultSystemAccessPolicy;
  const updatePolicy = (nextPolicy: SystemAccessPolicy) => onUpdate(environment.id, { accessPolicy: nextPolicy });
  return (
    <article className={isSelected ? "selected" : ""} onFocus={() => onSelect(environment.id)}>
      <div className="environment-row-header">
        <div>
          <span className="environment-number">Environment {index + 1}</span>
          <strong>{environment.name.trim() || "Unnamed environment"}</strong>
        </div>
        <button className="ghost-danger-button" disabled={removeDisabled} type="button" onClick={() => onRemove(environment.id)}>Remove</button>
      </div>
      <label>System name<input aria-label={`Environment ${index + 1} system name`} value={environment.systemName ?? ""} onChange={(event) => onUpdate(environment.id, { systemName: event.target.value })} /></label>
      <label>Environment name<input aria-label={`Environment ${index + 1} name`} value={environment.name} onChange={(event) => onUpdate(environment.id, { name: event.target.value })} /></label>
      <label>Initial prompt<textarea aria-label={`Environment ${index + 1} initial prompt`} rows={4} value={environment.initialPrompt} onChange={(event) => onUpdate(environment.id, { initialPrompt: event.target.value })} /></label>
      <fieldset className="environment-access-policy">
        <legend>Access policy</legend>
        <p className="muted">Deny by default. Add system roles that may use this environment.</p>
        <label>
          Workspace boundary
          <input
            aria-label={`Environment ${index + 1} workspace boundary`}
            value={policy.workspace_id}
            onChange={(event) => updatePolicy({ ...policy, workspace_id: event.target.value })}
          />
        </label>
        <RoleList label="Manage environments" roles={rolesFor(policy, "manage_environments")} onChange={(roles) => updatePolicy(withRoles(policy, ["edit_system", "manage_environments", "create_flow", "edit_flow"], roles))} />
        <RoleList label="Trigger runs" roles={rolesFor(policy, "trigger_run")} onChange={(roles) => updatePolicy(withRoles(policy, ["trigger_run"], roles))} />
        <RoleList label="View reports" roles={rolesFor(policy, "view_report")} onChange={(roles) => updatePolicy(withRoles(policy, ["view_system", "view_report"], roles))} />
      </fieldset>
      <div className="environment-prompt-preview">
        <span>{environment.systemName?.trim() || "System"} · {environment.name.trim() || "environment"}</span>
        <strong>{extractFirstUrl(environment.initialPrompt) || "No URL detected"}</strong>
        <span>Runs always use Kubernetes · workspace {policy.workspace_id || "default"}</span>
      </div>
    </article>
  );
}

function RoleList({ label, roles, onChange }: { label: string; roles: string[]; onChange: (roles: string[]) => void }) {
  return <label>{label}<input aria-label={`${label} roles`} value={roles.join(", ")} onChange={(event) => onChange(parseRoles(event.target.value))} /></label>;
}

function parseRoles(value: string) {
  return value.split(",").map((role) => role.trim()).filter(Boolean);
}

function rolesFor(policy: SystemAccessPolicy, action: keyof SystemAccessPolicy["grants"]) {
  const roles = (policy.grants[action] ?? []).map((grant) => grant.required.system_role).filter((role): role is string => Boolean(role));
  return roles.length > 0 ? roles : ["deny"];
}

function withRoles(policy: SystemAccessPolicy, actions: (keyof SystemAccessPolicy["grants"])[], roles: string[]) {
  const next = { ...policy, grants: { ...policy.grants } };
  for (const action of actions) next.grants[action] = roleGrants(roles.filter((role) => role !== "deny"));
  return next;
}
