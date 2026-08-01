import type { ThemeMode } from "../../theme";
import { DevModePreference } from "./DevModePreference";
import { ThemeToggle } from "../ThemeToggle";
import "./settings-page.css";

export function SettingsPage({ initialDevMode, theme, onThemeChange }: {
  initialDevMode?: boolean;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="page-header">
        <p className="eyebrow">Settings</p>
        <h2 id="settings-title">Workspace preferences</h2>
        <p className="muted">Manage review workspace preferences away from the run navigation.</p>
      </div>
      <div className="settings-card">
        <div>
          <h3>Appearance</h3>
          <p className="muted">Choose the color theme used across Flow Check on this device.</p>
        </div>
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
      </div>
      <div className="settings-card">
        <div>
          <h3>User settings</h3>
          <p className="muted">Control device-specific review preferences for this user.</p>
        </div>
        <DevModePreference initialDevMode={initialDevMode} />
      </div>
    </section>
  );
}
