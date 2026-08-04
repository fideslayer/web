import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export interface SystemCreateDraft {
  systemName: string;
  environmentName: string;
  siteUrl: string;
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
            <h3 id="system-create-title"><HelpLabel help="Create a new product/site boundary with its first runnable environment. Future Flows, Runs, Evidence, and Reports stay grouped under this System.">Create system</HelpLabel></h3>
            <p className="muted">
              Create the product/site first, then seed its first runnable environment.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>Close</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        <label>
          <HelpLabel help="This is the name reviewers see when choosing what product/site to run or review.">System display name</HelpLabel>
          <input
            autoFocus
            placeholder="Marketing website"
            value={createDraft.systemName}
            onChange={(event) => onDraftChange({ ...createDraft, systemName: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help="The first environment gives the System an immediate runnable target, usually qa, staging, or production.">First environment name</HelpLabel>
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
          <HelpLabel help="Target URL is the site the agent will open for Runs in this environment. It becomes part of Evidence and Report context.">Target URL</HelpLabel>
          <input
            placeholder="https://qa.x.com"
            value={createDraft.siteUrl}
            onChange={(event) => onDraftChange({ ...createDraft, siteUrl: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help="Initial prompt supplies run context such as seeded data and environment rules. Do not include secrets; those belong in backend configuration.">Initial prompt</HelpLabel>
          <textarea
            placeholder="Use QA seeded data for release coverage."
            rows={5}
            value={createDraft.initialPrompt}
            onChange={(event) => onDraftChange({
              ...createDraft,
              initialPrompt: event.target.value,
            })}
          />
        </label>
        <div className="environment-prompt-preview">
          <span>Target URL</span>
          <strong>{createDraft.siteUrl.trim() || "No URL set yet"}</strong>
          <span>Runs always use Kubernetes.</span>
        </div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <HelpLabel help="Create system saves the product/site boundary and its first environment so Flows can target it from Run Setup.">Create action</HelpLabel>
          <button type="button" onClick={onCreate}>Create system</button>
        </div>
      </section>
    </div>
  );
}
