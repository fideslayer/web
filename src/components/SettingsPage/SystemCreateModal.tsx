import { extractFirstUrl } from "./environmentSettingsHelpers";

export interface SystemCreateDraft {
  systemName: string;
  environmentName: string;
  initialPrompt: string;
}

interface SystemCreateModalProps {
  createDraft: SystemCreateDraft;
  createError: string | null;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: SystemCreateDraft) => void;
}

export function SystemCreateModal({
  createDraft,
  createError,
  onClose,
  onCreate,
  onDraftChange,
}: SystemCreateModalProps) {
  return (
    <div className="environment-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        aria-labelledby="system-create-title"
        aria-modal="true"
        className="environment-create-modal"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="environment-modal-heading">
          <div>
            <p className="eyebrow">New system</p>
            <h3 id="system-create-title">Create system</h3>
            <p className="muted">
              Create the product/site first, then seed its first runnable environment.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>Close</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        <label>
          System display name
          <input
            autoFocus
            placeholder="Marketing website"
            value={createDraft.systemName}
            onChange={(event) => onDraftChange({ ...createDraft, systemName: event.target.value })}
          />
        </label>
        <label>
          First environment name
          <input
            placeholder="qa"
            value={createDraft.environmentName}
            onChange={(event) => onDraftChange({
              ...createDraft,
              environmentName: event.target.value,
            })}
          />
        </label>
        <label>
          Initial prompt
          <textarea
            placeholder="Run against https://qa.x.com using QA seeded data."
            rows={5}
            value={createDraft.initialPrompt}
            onChange={(event) => onDraftChange({
              ...createDraft,
              initialPrompt: event.target.value,
            })}
          />
        </label>
        <div className="environment-prompt-preview">
          <span>Detected target</span>
          <strong>{extractFirstUrl(createDraft.initialPrompt) || "No URL detected yet"}</strong>
          <span>Runs always use Kubernetes.</span>
        </div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={onCreate}>Create system</button>
        </div>
      </section>
    </div>
  );
}
