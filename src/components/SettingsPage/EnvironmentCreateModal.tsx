import { extractFirstUrl } from "./environmentSettingsHelpers";

interface EnvironmentCreateModalProps {
  createDraft: { systemName: string; name: string; initialPrompt: string };
  createError: string | null;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: { systemName: string; name: string; initialPrompt: string }) => void;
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
            <p className="eyebrow">New system environment</p>
            <h3 id="environment-create-title">Add environment to a system</h3>
            <p className="muted">A system is the product you manage, such as a website. Environments provide URL/context; runs always use Kubernetes.</p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>Close</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        <label>System name<input autoFocus placeholder="Marketing website" value={createDraft.systemName} onChange={(event) => onDraftChange({ ...createDraft, systemName: event.target.value })} /></label>
        <label>Environment name<input placeholder="qa" value={createDraft.name} onChange={(event) => onDraftChange({ ...createDraft, name: event.target.value })} /></label>
        <label>Initial prompt<textarea placeholder="Run against https://qa.x.com using QA seeded data." rows={5} value={createDraft.initialPrompt} onChange={(event) => onDraftChange({ ...createDraft, initialPrompt: event.target.value })} /></label>
        <div className="environment-prompt-preview"><span>Detected target</span><strong>{extractFirstUrl(createDraft.initialPrompt) || "No URL detected yet"}</strong><span>Runs always use Kubernetes.</span></div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={onCreate}>Create system environment</button>
        </div>
      </section>
    </div>
  );
}
