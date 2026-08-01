import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { extractFirstUrl } from "./environmentSettingsHelpers";
import { EnvironmentRow } from "./EnvironmentRow";
import { SystemAccessSummary } from "./SystemAccessSummary";
import { systemGroups } from "./environmentSystemGroups";

interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  onCreate: () => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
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
  const systemCount = new Set(environments.map((environment) => environment.systemName?.trim() || "Primary website")).size;
  return (
    <section className="environment-summary-grid" aria-label="Environment health summary">
      <SummaryItem label="Managed systems" value={systemCount} note="Products or sites with runnable flows" />
      <SummaryItem label="Environments" value={environments.length} note="URL/context targets available to every new run" />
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
  onCreate,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentEditorProps) {
  return (
    <section className="settings-card environment-settings" aria-labelledby="environment-editor-title">
      <div className="environment-card-heading">
        <div>
          <p className="eyebrow">Workspace library</p>
          <h3 id="environment-editor-title">Systems and environments</h3>
          <p className="muted">Manage each product system, then define the environments that provide URL and context. Runs always use Kubernetes.</p>
        </div>
        <button className="secondary-button" type="button" onClick={onCreate}>Add new environment</button>
      </div>
      {loading ? <p className="muted">Loading shared environments…</p> : null}
      {error ? <p className="settings-error" role="alert">{error}</p> : null}
      <div className="environment-map-editor">
        {systemGroups(environments).map((group) => (
          <section className="system-card" key={group.systemName}>
            <div className="system-card-header">
              <span className="summary-label">System</span>
              <strong>{group.systemName}</strong>
              <span className="muted">{group.environments.length} environments · Attribute access controls view/run/edit/access</span>
            </div>
            <SystemAccessSummary environment={group.environments[0]?.environment} />
            {group.environments.map(({ environment, index }) => (
              <EnvironmentRow
                environment={environment}
                index={index}
                isSelected={environment.id === selectedId}
                key={environment.id}
                removeDisabled={environments.length === 1}
                onRemove={onRemove}
                onSelect={onSelect}
                onUpdate={onUpdate}
              />
            ))}
          </section>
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
      <h3 id="environment-impact-title">What this changes</h3>
      <ol>
        <li>Release owner picks a system environment in New Flow.</li>
        <li>Workspace access policy gates who can manage, run, or view it.</li>
        <li>The environment prompt becomes the agent startup context.</li>
        <li>Flows stay scoped to the selected system, mission, and evidence.</li>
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
      <div><strong>{saved ? "Saved" : "Review changes before saving"}</strong><p className="muted">Saved system environments are immediately available in the run setup selector.</p></div>
      <div className="settings-actions">
        <button className="secondary-button" disabled={saving} type="button" onClick={onReset}>Reset defaults</button>
        <button disabled={saving || loading} type="button" onClick={onSave}>{saving ? "Saving…" : "Save system environments"}</button>
      </div>
    </div>
  );
}
function SummaryItem({ label, note, value }: { label: string; note: string; value: number | string }) {
  return <article><span className="summary-label">{label}</span><strong>{value}</strong><span className="muted">{note}</span></article>;
}