import { HelpLabel } from "../HelpTooltip/HelpTooltip";

interface EnvironmentCreateModalProps {
  createDraft: { systemName: string; name: string; siteUrl: string; initialPrompt: string };
  createError: string | null;
  fixedSystemName?: string;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: { systemName: string; name: string; siteUrl: string; initialPrompt: string }) => void;
}

export function EnvironmentCreateModal({
  createDraft,
  createError,
  fixedSystemName,
  onClose,
  onCreate,
  onDraftChange,
}: EnvironmentCreateModalProps) {
  const systemName = fixedSystemName ?? createDraft.systemName;
  return (
    <div className="environment-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        aria-labelledby="environment-create-title"
        aria-modal="true"
        className="environment-create-modal"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="environment-modal-heading">
          <div>
            <p className="eyebrow">New system environment</p>
            <h3 id="environment-create-title">
              <HelpLabel help="Add a sibling target under the current System so the same Flow can run against different URLs or prompts.">Add environment</HelpLabel> to {systemName || "system"}
            </h3>
            <p className="muted">Environments provide URL/context; runs always use Kubernetes.</p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>Close</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        {fixedSystemName ? (
          <div className="environment-prompt-preview">
            <span>System</span>
            <strong>{fixedSystemName}</strong>
            <span>Environment will be created under this system.</span>
          </div>
        ) : (
          <label>
            <HelpLabel help="System name chooses the product/site boundary that will own this environment and its future Runs and Reports.">System name</HelpLabel>
            <input
              autoFocus
              placeholder="Marketing website"
              value={createDraft.systemName}
              onChange={(event) => onDraftChange({ ...createDraft, systemName: event.target.value })}
            />
          </label>
        )}
        <label>
          <HelpLabel help="Environment name is the reviewer-facing target label, such as qa, staging, or production.">Environment name</HelpLabel>
          <input
            autoFocus={Boolean(fixedSystemName)}
            placeholder="qa"
            value={createDraft.name}
            onChange={(event) => onDraftChange({ ...createDraft, name: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help="Target URL is the exact app/site the agent should exercise when this environment is selected in Run Setup.">Target URL</HelpLabel>
          <input
            placeholder="https://qa.x.com"
            value={createDraft.siteUrl}
            onChange={(event) => onDraftChange({ ...createDraft, siteUrl: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help="Initial prompt tells the agent how to use this environment and seeded data. Keep secrets out; backend runtime config owns secrets.">Initial prompt</HelpLabel>
          <textarea
            placeholder="Run against https://qa.x.com using QA seeded data."
            rows={5}
            value={createDraft.initialPrompt}
            onChange={(event) => onDraftChange({ ...createDraft, initialPrompt: event.target.value })}
          />
        </label>
        <div className="environment-prompt-preview">
          <span>Detected target</span>
          <strong>{createDraft.siteUrl.trim() || "No URL set yet"}</strong>
          <span>Runs always use Kubernetes.</span>
        </div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <HelpLabel help="Create environment saves this sibling target so existing System Flows can run against it and Reports show the correct context.">Create action</HelpLabel>
          <button type="button" onClick={onCreate}>Create system environment</button>
        </div>
      </section>
    </div>
  );
}
