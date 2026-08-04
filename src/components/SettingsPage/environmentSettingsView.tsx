import { useTranslation } from "../../i18n";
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
  const { t } = useTranslation();
  const systemCount = new Set(
    environments.map((environment) => environment.systemName?.trim() || "Primary website"),
  ).size;
  return (
    <section className="environment-summary-grid" aria-label={t("ui.env.environments")}>
      <SummaryItem label={t("ui.env.managedSystems")} value={systemCount} note={t("ui.env.managedSystemsNote")} />
      <SummaryItem label={t("ui.env.environments")} value={environments.length} note={t("ui.env.environmentsNote")} />
      <SummaryItem label={t("ui.env.ready")} value={completeCount} note={t("ui.env.readyNote")} />
      <SummaryItem label={t("ui.env.selectedPreview")} value={selected?.systemName?.trim() || t("ui.env.none")} note={selected?.name.trim() ? `${selected.name.trim()} ${t("ui.env.environment")}` : t("ui.env.previewFirst")} />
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
  const { t } = useTranslation();
  return (
    <section className="settings-card environment-settings" aria-labelledby="environment-editor-title">
      <div className="environment-card-heading">
        <div>
          <p className="eyebrow">{t("ui.env.library")}</p>
          <h3 id="environment-editor-title"><HelpLabel help={t("ui.env.systemsTitle")}>{t("ui.env.systemsTitle")}</HelpLabel></h3>
          <p className="muted">{t("ui.env.libraryDescription")}</p>
        </div>
        <div className="settings-actions">
          <HelpLabel help={t("ui.env.newSystem")}>{t("ui.env.newSystem")}</HelpLabel>
          <button className="secondary-button" type="button" onClick={onCreateSystem}>{t("ui.env.addSystem")}</button>
        </div>
      </div>
      {loading ? <p className="muted">{t("ui.env.loading")}</p> : null}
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
  const { t } = useTranslation();
  const selectedTarget = extractFirstUrl(selected?.initialPrompt ?? "");
  return (
    <aside className="environment-run-impact" aria-labelledby="environment-impact-title">
      <p className="eyebrow">{t("ui.env.runImpact")}</p>
      <h3 id="environment-impact-title"><HelpLabel help={t("ui.env.whatChanges")}>{t("ui.env.whatChanges")}</HelpLabel></h3>
      <ol>
        <li>Validation owner picks a System and one of its sibling Environments in New Flow.</li>
        <li>System access policy gates who can manage, run, or view it.</li>
        <li>The environment prompt becomes the agent startup context.</li>
        <li>Flows stay scoped to the System and can run across several Environments.</li>
        <li>Runs always use Kubernetes; infrastructure is not user-selectable.</li>
      </ol>
      <div className="selected-environment-receipt">
        <span className="summary-label">{t("ui.env.currentPreview")}</span>
        <strong>{selected?.systemName?.trim() || t("ui.env.noSystemSelected")}</strong>
        {selected?.name.trim() ? <span>{selected.name.trim()} {t("ui.env.environment")}</span> : null}
        <span>{t("ui.env.workspace", { workspace: selected?.accessPolicy?.workspace_id || "default" })}</span>
        <p>{selected?.initialPrompt.trim() || t("ui.env.addPrompt")}</p>
        {selectedTarget ? <a href={selectedTarget}>{selectedTarget}</a> : null}
      </div>
      <a className="use-in-run-link" href="/flows/new">{t("ui.env.useInRun")}</a>
    </aside>
  );
}

export function EnvironmentSaveBar({ loading, saved, saving, onReset, onSave }: EnvironmentSaveBarProps) {
  const { t } = useTranslation();
  return (
    <div className="environment-save-bar">
      <div>
        <strong><HelpLabel help={saved ? t("ui.env.saved") : t("ui.env.reviewBeforeSave")}>{saved ? t("ui.env.saved") : t("ui.env.reviewBeforeSave")}</HelpLabel></strong>
        <p className="muted">{t("ui.env.saveDescription")}</p>
      </div>
      <div className="settings-actions">
        <HelpLabel help={t("ui.env.resetDefaults")}>{t("ui.env.resetDefaults")}</HelpLabel>
        <button className="secondary-button" disabled={saving} type="button" onClick={onReset}>{t("ui.env.resetDefaults")}</button>
        <HelpLabel help={t("ui.env.saveEnvironments")}>{t("ui.env.saveEnvironments")}</HelpLabel>
        <button disabled={saving || loading} type="button" onClick={onSave}>{saving ? t("ui.env.saving") : t("ui.env.saveSystem")}</button>
      </div>
    </div>
  );
}

function SummaryItem({ label, note, value }: { label: string; note: string; value: number | string }) {
  return <article><span className="summary-label">{label}</span><strong>{value}</strong><span className="muted">{note}</span></article>;
}
