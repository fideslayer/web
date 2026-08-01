import { APP_PATHS } from "../../app/paths";
import "./settings-page.css";

export function SettingsPage() {
  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="page-header">
        <p className="eyebrow">Workspace settings</p>
        <h2 id="settings-title">Workspace preferences</h2>
        <p className="muted">Manage shared workspace configuration separately from user preferences.</p>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>Systems and environments</h3>
          <p className="muted">Shared system targets, environment prompts, and runtime choices used by every run.</p>
        </div>
        <a className="use-in-run-link" href={APP_PATHS.environments}>Manage systems</a>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>Schedules</h3>
          <p className="muted">Workspace-owned recurring checks and release-review automation.</p>
        </div>
        <a className="use-in-run-link" href={APP_PATHS.schedules}>Manage schedules</a>
      </div>
    </section>
  );
}
