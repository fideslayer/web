import { useState } from "react";
import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

function readDevModePreference(fallback = false) {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEYS.runDetailDevMode);
  return stored == null ? fallback : stored === "true";
}

function writeDevModePreference(devMode: boolean) {
  if (typeof window !== "undefined") window.localStorage.setItem(LOCAL_STORAGE_KEYS.runDetailDevMode, String(devMode));
}

export function DevModePreference({ initialDevMode }: { initialDevMode?: boolean }) {
  const [devMode, setDevMode] = useState(() => readDevModePreference(initialDevMode));
  const updateDevMode = (nextDevMode: boolean) => {
    setDevMode(nextDevMode);
    writeDevModePreference(nextDevMode);
  };

  return (
    <label className="settings-toggle-card">
      <span>
        <strong><HelpLabel help="Dev Mode reveals raw runtime logs and debugging details on Run Detail pages. It is for technical investigation and should stay off for normal reviewers.">Dev Mode</HelpLabel></strong>
        <small>Show Kubernetes runtime logs and debugging details on Run Detail pages.</small>
      </span>
      <input checked={devMode} type="checkbox" onChange={(event) => updateDevMode(event.target.checked)} />
    </label>
  );
}
