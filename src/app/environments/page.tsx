import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import "../../components/SettingsPage/settings-page.css";

export function EnvironmentsPage() {
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">Environments</p>
        <h2 id="environments-title">Environment management</h2>
        <p className="muted">
          Manage workspace predefined environment prompts that release-confidence runs can select at start time.
        </p>
      </div>
      <EnvironmentSettings />
    </section>
  );
}
