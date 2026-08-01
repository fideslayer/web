import type { ThemeMode } from "../../theme";
import { ThemeToggle } from "../ThemeToggle";
import { DevModePreference } from "./DevModePreference";
import "./settings-page.css";

export function UserSettingsPage({ initialDevMode, theme, onThemeChange }: {
  initialDevMode?: boolean;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  return (
    <section className="settings-page" aria-labelledby="user-settings-title">
      <div className="page-header">
        <p className="eyebrow">User settings</p>
        <h2 id="user-settings-title">Personal preferences</h2>
        <p className="muted">Control device-specific review preferences for your account only.</p>
      </div>
      <div className="settings-card">
        <div>
          <h3>Appearance</h3>
          <p className="muted">Choose the color theme used across FidesLayer on this device.</p>
        </div>
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
      </div>
      <div className="settings-card">
        <div>
          <h3>Debugging</h3>
          <p className="muted">Developer-only visibility for runtime internals.</p>
        </div>
        <DevModePreference initialDevMode={initialDevMode} />
      </div>
    </section>
  );
}
