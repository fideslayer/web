import type { SystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { extractFirstUrl } from "./environmentSettingsHelpers";
import { SystemCard } from "./SystemCard";
import { systemGroups } from "./environmentSystemGroups";

interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  onCreateEnvironment: (systemName: string) => void;
  onCreateSystem: () => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onSystemPolicyChange: (systemName: string, policy: SystemAccessPolicy) => void;
  onSystemRename: (systemName: string, nextName: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}
interface EnvironmentRunImpactProps {
  selected: EnvironmentPromptDraft | undefined;
}
interface EnvironmentSaveBarProps {
  loading: boolean;
  saved: boolean;
  saving: boolean;
  onReset: () => void;
  onSave: () => void;
}

export function EnvironmentSummary({
  completeCount,
  environments,
  selected,
}: {
  completeCount: number;
  environments: EnvironmentPromptDraft[];
  selected: EnvironmentPromptDraft | undefined;
}) {
  const systemCount = new Set(
    environments.map((environment) => environment.systemName?.trim() || "Primary website"),
  ).size;
  return (
    <section className="environment-summary-grid" aria-label="Environment health summary">
      <SummaryItem label="Managed systems" value={systemCount} note="Products or sites with runnable flows" />
      <SummaryItem label="Environments" value={environments.length} note="Sibling targets available to System flows" />
      <SummaryItem label="Ready to use" value={completeCount} note="Named prompts with launch context" />
      <SummaryItem label="Selected preview" value={selected?.systemName?.trim() || "None"} note={selected?.name.trim() ? `${selected.name.trim()} environment` : "What the run setup selector will show first"} />
    </section>
  );
}

export function EnvironmentEditor({
  environments,
  error,
  loading,
  selectedId,
  onCreateEnvironment,
  onCreateSystem,
  onRemove,
  onSelect,
  onSystemPolicyChange,
  onSystemRename,
  onUpdate,
}: EnvironmentEditorProps) {
  return (
    <section className="settings-card environment-settings" aria-labelledby="environment-editor-title">
      <div className="environment-card-heading">
        <div>
          <p className="eyebrow">Workspace system library</p>
          <h3 id="environment-editor-title"><HelpLabel help="Systems group product surfaces, while environments provide the URL and prompt context used by Runs. This keeps Run Setup focused on selecting intent rather than editing infrastructure.">Systems and environments</HelpLabel></h3>
          <p className="muted">
            Manage each product system first, then define sibling Flows and Environments that Runs connect.
          </p>
        </div>
        <div className="settings-actions">
          <HelpLabel help="Create a System when a new product/site needs its own Flows, Environments, access policy, Runs, and Reports.">New system</HelpLabel>
          <button className="secondary-button" type="button" onClick={onCreateSystem}>Add new system</button>
        </div>
      </div>
      {loading ? <p className="muted">Loading shared systems…</p> : null}
      {error ? <p className="settings-error" role="alert">{error}</p> : null}
      <div className="environment-map-editor">
        {systemGroups(environments).map((group) => (
          <SystemCard
            environments={environments}
            group={group}
            key={group.systemName}
            selectedId={selectedId}
            onCreateEnvironment={onCreateEnvironment}
            onRemove={onRemove}
            onSelect={onSelect}
            onSystemPolicyChange={onSystemPolicyChange}
            onSystemRename={onSystemRename}
            onUpdate={onUpdate}
          />
        ))}
      </div>
    </section>
  );
}

export function EnvironmentRunImpact({ selected }: EnvironmentRunImpactProps) {
  const selectedTarget = extractFirstUrl(selected?.initialPrompt ?? "");
  return (
    <aside className="environment-run-impact" aria-labelledby="environment-impact-title">
      <p className="eyebrow">Run impact</p>
      <h3 id="environment-impact-title"><HelpLabel help="This panel previews how the selected environment will affect future Runs, Reports, Evidence, and reviewer access before you save it.">What this changes</HelpLabel></h3>
      <ol>
        <li>Validation owner picks a System and one of its sibling Environments in New Flow.</li>
        <li>System access policy gates who can manage, run, or view it.</li>
        <li>The environment prompt becomes the agent startup context.</li>
        <li>Flows stay scoped to the System and can run across several Environments.</li>
        <li>Runs always use Kubernetes; infrastructure is not user-selectable.</li>
      </ol>
      <div className="selected-environment-receipt">
        <span className="summary-label">Current preview</span>
        <strong>{selected?.systemName?.trim() || "No system selected"}</strong>
        {selected?.name.trim() ? <span>{selected.name.trim()} environment</span> : null}
        <span>Workspace: {selected?.accessPolicy?.workspace_id || "default"}</span>
        <p>{selected?.initialPrompt.trim() || "Add a prompt to preview how this will launch a run."}</p>
        {selectedTarget ? <a href={selectedTarget}>{selectedTarget}</a> : null}
      </div>
      <a className="use-in-run-link" href="/flows/new">Use in run setup</a>
    </aside>
  );
}

export function EnvironmentSaveBar({ loading, saved, saving, onReset, onSave }: EnvironmentSaveBarProps) {
  return (
    <div className="environment-save-bar">
      <div>
        <strong><HelpLabel help="Unsaved environment or access edits do not affect Run Setup until saved. Saving publishes the updated run context to the workspace selector.">{saved ? "Saved" : "Review changes before saving"}</HelpLabel></strong>
        <p className="muted">Saved system environments are immediately available in the run setup selector.</p>
      </div>
      <div className="settings-actions">
        <HelpLabel help="Reset defaults reverts the unsaved Settings draft back to default system environments. Save is still required before users see changes in Run Setup.">Reset defaults</HelpLabel>
        <button className="secondary-button" disabled={saving} type="button" onClick={onReset}>Reset defaults</button>
        <HelpLabel help="Save publishes Systems, Environments, prompts, and access policies so future Runs and Reports use the updated context.">Save environments</HelpLabel>
        <button disabled={saving || loading} type="button" onClick={onSave}>{saving ? "Saving…" : "Save system environments"}</button>
      </div>
    </div>
  );
}

function SummaryItem({ label, note, value }: { label: string; note: string; value: number | string }) {
  return <article><span className="summary-label">{label}</span><strong>{value}</strong><span className="muted">{note}</span></article>;
}
