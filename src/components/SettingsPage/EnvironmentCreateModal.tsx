import { extractFirstUrl } from "./environmentSettingsHelpers";

interface EnvironmentCreateModalProps {
  createDraft: { name: string; initialPrompt: string; runtime: "docker" | "kubernetes" };
  createError: string | null;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: { name: string; initialPrompt: string; runtime: "docker" | "kubernetes" }) => void;
}

export function EnvironmentCreateModal({
  createDraft,
  createError,
  onClose,
  onCreate,
  onDraftChange,
}: EnvironmentCreateModalProps) {
  return (
    <div className="environment-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section aria-labelledby="environment-create-title" aria-modal="true" className="environment-create-modal" role="dialog" onMouseDown={(event) => event.stopPropagation()}>
        <div className="environment-modal-heading">
          <div>
            <p className="eyebrow">New workspace target</p>
            <h3 id="environment-create-title">Add new environment</h3>
            <p className="muted">Name the option and define the startup prompt that will be passed to the agent.</p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>Close</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        <label>Environment name<input autoFocus placeholder="qa" value={createDraft.name} onChange={(event) => onDraftChange({ ...createDraft, name: event.target.value })} /></label>
        <label>Runtime<select value={createDraft.runtime} onChange={(event) => onDraftChange({ ...createDraft, runtime: event.target.value as "docker" | "kubernetes" })}>
          <option value="docker">Docker container</option>
          <option value="kubernetes">Kubernetes Job/Pod</option>
        </select></label>
        <label>Initial prompt<textarea placeholder="Run against https://qa.x.com using QA seeded data." rows={5} value={createDraft.initialPrompt} onChange={(event) => onDraftChange({ ...createDraft, initialPrompt: event.target.value })} /></label>
        <div className="environment-prompt-preview"><span>Detected target</span><strong>{extractFirstUrl(createDraft.initialPrompt) || "No URL detected yet"}</strong></div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={onCreate}>Create environment</button>
        </div>
      </section>
    </div>
  );
}
