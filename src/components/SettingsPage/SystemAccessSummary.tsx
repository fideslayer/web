import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { defaultSystemAccessPolicy } from "../DogfoodRunSetupPage/environmentPreferences";

interface SystemAccessSummaryProps {
  environment: EnvironmentPromptDraft | undefined;
}

const ACTION_LABELS = [
  ["view_system", "View"],
  ["trigger_run", "Run"],
  ["edit_system", "Edit"],
  ["manage_access", "Access"],
] as const;

export function SystemAccessSummary({ environment }: SystemAccessSummaryProps) {
  const policy = environment?.accessPolicy ?? defaultSystemAccessPolicy;
  return (
    <div className="system-access-summary" aria-label="System access policy">
      <span className="summary-label">Access</span>
      <strong>{policy?.workspace_id ?? "default"}</strong>
      <div className="system-access-chips">
        {ACTION_LABELS.map(([action, label]) => (
          <span className="access-chip" key={action}>{label}: {rolesForAction(environment, action).join(" /")}</span>
        ))}
      </div>
    </div>
  );
}

function rolesForAction(environment: EnvironmentPromptDraft | undefined, action: typeof ACTION_LABELS[number][0]) {
  const grants = (environment?.accessPolicy ?? defaultSystemAccessPolicy).grants[action] ?? [];
  const roles = grants
    .map((grant) => grant.required.system_role)
    .filter((role): role is string => Boolean(role));
  return roles.length > 0 ? roles : ["deny"];
}
